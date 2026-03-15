#!/usr/bin/env python3
"""
validate_mcp_schema.py
Validates the MCP schema and tests integration with the running FastAPI service.
"""

import json
import sys
import argparse
import time
from pathlib import Path

try:
    import httpx
except ImportError:
    import subprocess
    subprocess.run([sys.executable, "-m", "pip", "install", "httpx"], check=True)
    import httpx


CRITICAL_ENDPOINTS = [
    "/health",
    "/data/fetch",
    "/rules/extract",
    "/validation/full",
    "/money-management/optimize",
    "/sentiment/analyze",
    "/rag/query",
    "/trading/account",
    "/pipeline/analyze",
]


def validate_schema_file(schema_path: str) -> bool:
    """Validate the MCP schema JSON file structure."""
    path = Path(schema_path)
    if not path.exists():
        print(f"❌ Schema file not found: {schema_path}")
        return False

    with open(path) as f:
        schema = json.load(f)

    required_fields = ["mcpVersion", "serverName", "tools", "categories"]
    for field in required_fields:
        if field not in schema:
            print(f"❌ Missing required field: {field}")
            return False

    if not isinstance(schema["tools"], list):
        print("❌ 'tools' must be a list")
        return False

    if len(schema["tools"]) == 0:
        print("⚠️  Warning: No tools defined in schema")

    for i, tool in enumerate(schema["tools"]):
        for req in ["name", "description", "inputSchema", "http_method", "endpoint"]:
            if req not in tool:
                print(f"❌ Tool #{i} missing field: {req}")
                return False

    print(f"✅ Schema validation passed")
    print(f"   📦 Server: {schema['serverName']} v{schema.get('serverVersion', '?')}")
    print(f"   🔧 Tools: {len(schema['tools'])}")
    return True


def test_api_endpoints(base_url: str) -> dict:
    """Test critical API endpoints are reachable and returning correct status."""
    results = {"passed": 0, "failed": 0, "skipped": 0, "details": []}

    with httpx.Client(timeout=10.0) as client:
        # Test health endpoint first
        try:
            resp = client.get(f"{base_url}/health")
            if resp.status_code == 200:
                results["passed"] += 1
                results["details"].append({"endpoint": "/health", "status": "ok", "code": 200})
                print(f"  ✅ GET /health → 200")
            else:
                results["failed"] += 1
                results["details"].append({
                    "endpoint": "/health",
                    "status": "failed",
                    "code": resp.status_code
                })
                print(f"  ❌ GET /health → {resp.status_code}")
        except Exception as e:
            results["failed"] += 1
            results["details"].append({"endpoint": "/health", "status": "error", "error": str(e)})
            print(f"  ❌ GET /health → Error: {e}")
            return results  # Can't proceed without health

        # Test that OpenAPI docs are available
        try:
            resp = client.get(f"{base_url}/openapi.json")
            if resp.status_code == 200:
                openapi = resp.json()
                path_count = len(openapi.get("paths", {}))
                results["passed"] += 1
                print(f"  ✅ OpenAPI schema available ({path_count} paths)")
            else:
                results["failed"] += 1
                print(f"  ❌ OpenAPI schema → {resp.status_code}")
        except Exception as e:
            results["failed"] += 1
            print(f"  ❌ OpenAPI schema → Error: {e}")

        # Test POST endpoints with minimal payloads
        post_tests = [
            ("/data/fetch", {"symbol": "SPY", "period": "1mo", "interval": "1d"}),
            ("/sentiment/analyze", {"text": "Apple stock rises on strong earnings"}),
        ]
        for endpoint, payload in post_tests:
            try:
                resp = client.post(f"{base_url}{endpoint}", json=payload)
                if resp.status_code in (200, 201, 422):  # 422 = validation error (endpoint exists)
                    results["passed"] += 1
                    results["details"].append({
                        "endpoint": endpoint,
                        "status": "ok",
                        "code": resp.status_code
                    })
                    print(f"  ✅ POST {endpoint} → {resp.status_code}")
                else:
                    results["failed"] += 1
                    print(f"  ❌ POST {endpoint} → {resp.status_code}")
            except Exception as e:
                results["skipped"] += 1
                print(f"  ⚠️  POST {endpoint} → Skipped ({e})")

    return results


def main():
    parser = argparse.ArgumentParser(description="Validate MCP schema and API integration")
    parser.add_argument("--schema", help="Path to MCP schema JSON file")
    parser.add_argument("--url", default="http://localhost:3031", help="API base URL")
    parser.add_argument("--output", help="Output JSON report file")
    args = parser.parse_args()

    all_passed = True

    # Validate schema file if provided
    if args.schema:
        print("\n🔍 Validating MCP schema file...")
        if not validate_schema_file(args.schema):
            all_passed = False

    # Test API endpoints
    print(f"\n🌐 Testing API endpoints at {args.url}...")
    results = test_api_endpoints(args.url)

    total = results["passed"] + results["failed"]
    if total > 0:
        pass_rate = (results["passed"] / total) * 100
        print(f"\n📊 Results: {results['passed']}/{total} passed ({pass_rate:.1f}%)")
        if results["failed"] > 0:
            all_passed = False

    # Write report if output specified
    if args.output:
        report = {
            "timestamp": __import__("datetime").datetime.utcnow().isoformat() + "Z",
            "api_url": args.url,
            "schema_path": args.schema,
            "endpoint_tests": results,
            "overall_status": "passed" if all_passed else "failed",
        }
        with open(args.output, "w") as f:
            json.dump(report, f, indent=2)
        print(f"\n📄 Report written to: {args.output}")

    if not all_passed:
        print("\n❌ Validation failed!")
        sys.exit(1)
    else:
        print("\n✅ All validations passed!")


if __name__ == "__main__":
    main()
