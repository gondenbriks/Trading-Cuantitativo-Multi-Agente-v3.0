#!/usr/bin/env python3
"""
mcp_health_check.py
Monitors the health of MCP-connected services (scheduled every 30 min in CI).
"""

import json
import sys
import os
import time
import argparse
from datetime import datetime, timezone

try:
    import httpx
except ImportError:
    import subprocess
    subprocess.run([sys.executable, "-m", "pip", "install", "httpx"], check=True)
    import httpx


HEALTH_ENDPOINTS = [
    {"path": "/health", "method": "GET", "expected_status": 200, "critical": True},
    {"path": "/openapi.json", "method": "GET", "expected_status": 200, "critical": True},
    {"path": "/rag/stats", "method": "GET", "expected_status": [200, 503], "critical": False},
    {"path": "/trading/market-hours", "method": "GET", "expected_status": [200, 401, 503], "critical": False},
]


def check_endpoint(client: httpx.Client, base_url: str, endpoint: dict) -> dict:
    """Check a single endpoint health."""
    path = endpoint["path"]
    method = endpoint["method"]
    expected = endpoint["expected_status"]
    if isinstance(expected, int):
        expected = [expected]

    start = time.time()
    try:
        if method == "GET":
            resp = client.get(f"{base_url}{path}", timeout=10.0)
        else:
            resp = client.post(f"{base_url}{path}", json={}, timeout=10.0)

        elapsed_ms = (time.time() - start) * 1000
        ok = resp.status_code in expected

        return {
            "path": path,
            "method": method,
            "status_code": resp.status_code,
            "response_ms": round(elapsed_ms, 2),
            "healthy": ok,
            "critical": endpoint["critical"],
            "error": None,
        }
    except httpx.ConnectError as e:
        return {
            "path": path,
            "method": method,
            "status_code": None,
            "response_ms": None,
            "healthy": False,
            "critical": endpoint["critical"],
            "error": f"Connection refused: {e}",
        }
    except Exception as e:
        return {
            "path": path,
            "method": method,
            "status_code": None,
            "response_ms": None,
            "healthy": False,
            "critical": endpoint["critical"],
            "error": str(e),
        }


def run_health_check(base_url: str, output_path: str = None):
    """Run all health checks and generate report."""
    print(f"\n🏥 MCP Health Monitor")
    print(f"   URL: {base_url}")
    print(f"   Time: {datetime.now(timezone.utc).isoformat()}")
    print(f"{'─' * 50}")

    results = []
    critical_failures = []

    with httpx.Client() as client:
        for endpoint in HEALTH_ENDPOINTS:
            result = check_endpoint(client, base_url, endpoint)
            results.append(result)

            status_icon = "✅" if result["healthy"] else "❌"
            critical_tag = " [CRITICAL]" if result["critical"] and not result["healthy"] else ""
            ms_str = f"{result['response_ms']:.0f}ms" if result["response_ms"] else "N/A"

            print(
                f"  {status_icon} {result['method']} {result['path']} "
                f"→ {result['status_code'] or 'Error'} "
                f"({ms_str}){critical_tag}"
            )
            if result["error"]:
                print(f"     └─ {result['error']}")

            if not result["healthy"] and result["critical"]:
                critical_failures.append(result)

    # Summary
    healthy = sum(1 for r in results if r["healthy"])
    total = len(results)
    overall_healthy = len(critical_failures) == 0

    print(f"\n{'─' * 50}")
    print(f"📊 Score: {healthy}/{total} endpoints healthy")
    print(f"🔴 Critical failures: {len(critical_failures)}")
    print(f"🟢 Overall status: {'HEALTHY' if overall_healthy else 'DEGRADED'}")

    # Generate report
    report = {
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "base_url": base_url,
        "overall_status": "healthy" if overall_healthy else "degraded",
        "summary": {
            "total": total,
            "healthy": healthy,
            "unhealthy": total - healthy,
            "critical_failures": len(critical_failures),
        },
        "endpoints": results,
    }

    if output_path:
        with open(output_path, "w") as f:
            json.dump(report, f, indent=2)
        print(f"\n📄 Report: {output_path}")

    return overall_healthy, report


def main():
    parser = argparse.ArgumentParser(description="MCP health monitor")
    parser.add_argument("--url", default="http://localhost:3031", help="Service base URL")
    parser.add_argument("--output", help="Output JSON report file")
    args = parser.parse_args()

    healthy, report = run_health_check(args.url, args.output)
    sys.exit(0 if healthy else 1)


if __name__ == "__main__":
    main()
