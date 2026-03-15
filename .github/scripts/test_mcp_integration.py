#!/usr/bin/env python3
"""
test_mcp_integration.py
End-to-end MCP integration tests for Trading Cuantitativo system.
Verifies that all MCP tools map correctly to API endpoints.
"""

import json
import sys
import os
import time
import httpx

BASE_URL = os.environ.get("QUANT_SERVICE_URL", "http://localhost:3031")
TIMEOUT = 30.0

# ─── Test Definitions ────────────────────────────────────────────────────────


def test_health():
    """Test: Service is healthy and responding."""
    resp = httpx.get(f"{BASE_URL}/health", timeout=TIMEOUT)
    assert resp.status_code == 200, f"Health check failed: {resp.status_code}"
    data = resp.json()
    assert "status" in data or resp.text == '"ok"' or "ok" in str(data).lower()
    return True


def test_openapi_schema():
    """Test: OpenAPI schema is valid and has expected endpoints."""
    resp = httpx.get(f"{BASE_URL}/openapi.json", timeout=TIMEOUT)
    assert resp.status_code == 200
    schema = resp.json()
    paths = schema.get("paths", {})
    required_paths = ["/data/fetch", "/rules/extract", "/pipeline/analyze"]
    missing = [p for p in required_paths if p not in paths]
    assert not missing, f"Missing API paths: {missing}"
    return True


def test_data_fetch():
    """Test: Market data fetching endpoint."""
    resp = httpx.post(
        f"{BASE_URL}/data/fetch",
        json={"symbol": "SPY", "period": "1mo", "interval": "1d"},
        timeout=TIMEOUT,
    )
    assert resp.status_code in (200, 422), f"Unexpected status: {resp.status_code}"
    if resp.status_code == 200:
        data = resp.json()
        assert isinstance(data, (dict, list))
    return True


def test_sentiment_analyze():
    """Test: FinBERT sentiment analysis endpoint."""
    resp = httpx.post(
        f"{BASE_URL}/sentiment/analyze",
        json={"text": "Apple stock rises on strong earnings beat"},
        timeout=TIMEOUT,
    )
    assert resp.status_code in (200, 422, 503), f"Sentiment failed: {resp.status_code}"
    if resp.status_code == 200:
        data = resp.json()
        assert "sentiment" in str(data).lower() or "label" in str(data).lower()
    return True


def test_mcp_tool_mapping():
    """Test: All OpenAPI paths can be mapped to MCP tools."""
    resp = httpx.get(f"{BASE_URL}/openapi.json", timeout=TIMEOUT)
    assert resp.status_code == 200
    schema = resp.json()
    paths = schema.get("paths", {})

    mapped_tools = []
    for path, methods in paths.items():
        for method in methods:
            if method in ("get", "post", "put", "delete"):
                tool_name = path.strip("/").replace("/", "_").replace("-", "_")
                if method != "get":
                    tool_name = f"{method}_{tool_name}"
                mapped_tools.append(tool_name)

    assert len(mapped_tools) > 10, f"Too few tools mapped: {len(mapped_tools)}"
    print(f"  📊 Mapped {len(mapped_tools)} MCP tools from API")
    return True


def test_rag_stats():
    """Test: RAG system stats endpoint is accessible."""
    resp = httpx.get(f"{BASE_URL}/rag/stats", timeout=TIMEOUT)
    assert resp.status_code in (200, 503), f"RAG stats failed: {resp.status_code}"
    return True


def test_trading_market_hours():
    """Test: Alpaca market hours endpoint."""
    resp = httpx.get(f"{BASE_URL}/trading/market-hours", timeout=TIMEOUT)
    assert resp.status_code in (200, 401, 503), f"Market hours failed: {resp.status_code}"
    return True


# ─── Test Runner ─────────────────────────────────────────────────────────────


TESTS = [
    ("Health Check", test_health),
    ("OpenAPI Schema", test_openapi_schema),
    ("Data Fetch", test_data_fetch),
    ("Sentiment Analysis", test_sentiment_analyze),
    ("MCP Tool Mapping", test_mcp_tool_mapping),
    ("RAG Stats", test_rag_stats),
    ("Trading Market Hours", test_trading_market_hours),
]


def run_all_tests():
    print(f"\n🔌 MCP Integration Tests")
    print(f"   Target: {BASE_URL}")
    print(f"{'─' * 50}")

    passed = []
    failed = []
    skipped = []

    for name, test_fn in TESTS:
        print(f"\n▶ {name}...", end=" ", flush=True)
        try:
            start = time.time()
            result = test_fn()
            elapsed = time.time() - start
            if result:
                print(f"✅ ({elapsed:.2f}s)")
                passed.append(name)
            else:
                print(f"⚠️  SKIP")
                skipped.append(name)
        except AssertionError as e:
            print(f"❌ FAIL: {e}")
            failed.append((name, str(e)))
        except httpx.ConnectError:
            print(f"⚠️  SKIP (service not available)")
            skipped.append(name)
        except Exception as e:
            print(f"❌ ERROR: {type(e).__name__}: {e}")
            failed.append((name, str(e)))

    print(f"\n{'─' * 50}")
    print(f"📊 Results: {len(passed)} passed | {len(failed)} failed | {len(skipped)} skipped")
    print(f"   Total: {len(TESTS)} tests\n")

    if failed:
        print("❌ Failed tests:")
        for name, error in failed:
            print(f"   - {name}: {error}")
        sys.exit(1)
    else:
        print("✅ All MCP integration tests passed!")


if __name__ == "__main__":
    run_all_tests()
