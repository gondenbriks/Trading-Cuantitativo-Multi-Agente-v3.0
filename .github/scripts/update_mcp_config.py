#!/usr/bin/env python3
"""
update_mcp_config.py
Updates mcp.json with the latest generated MCP tool schema.
This file is read by Claude/Gemini/other AI systems to discover available tools.
"""

import json
import argparse
import sys
from pathlib import Path
from datetime import datetime, timezone


def update_mcp_config(schema_path: str, output_path: str):
    """Generate or update the root mcp.json configuration file."""

    # Load the generated tool schema
    schema_file = Path(schema_path)
    if not schema_file.exists():
        print(f"❌ Schema file not found: {schema_path}", file=sys.stderr)
        sys.exit(1)

    with open(schema_file) as f:
        tool_schema = json.load(f)

    # Build mcp.json structure (compatible with Claude Desktop, Gemini, etc.)
    mcp_config = {
        "mcpServers": {
            "trading-quant-backend": {
                "command": "python",
                "args": [
                    "-m",
                    "uvicorn",
                    "main:app",
                    "--host",
                    "0.0.0.0",
                    "--port",
                    "3031",
                ],
                "cwd": "mini-services/quant-service",
                "env": {
                    "ENVIRONMENT": "production",
                    "PYTHONPATH": ".",
                },
                "description": tool_schema.get(
                    "description",
                    "Trading Cuantitativo Multi-Agente API"
                ),
                "version": tool_schema.get("serverVersion", "3.0.0"),
                "tools": [
                    {
                        "name": tool["name"],
                        "description": tool["description"],
                        "category": tool.get("category", "general"),
                        "inputSchema": tool.get("inputSchema", {}),
                        "endpoint": tool.get("endpoint", ""),
                        "method": tool.get("http_method", "POST"),
                    }
                    for tool in tool_schema.get("tools", [])
                ],
            }
        },
        "metadata": {
            "project": "Trading-Cuantitativo-Multi-Agente-v3.0",
            "description": "Sistema completo de trading cuantitativo con ML, FinBERT, RAG, Whisper y Alpaca",
            "version": tool_schema.get("serverVersion", "3.0.0"),
            "generated_at": datetime.now(timezone.utc).isoformat(),
            "total_tools": len(tool_schema.get("tools", [])),
            "tech_stack": {
                "backend": "FastAPI + Python 3.11",
                "frontend": "Next.js 16 + React 19 + TypeScript",
                "ml": ["FinBERT", "Whisper", "XGBoost", "NSGA-II"],
                "data": ["ChromaDB", "yfinance", "pandas-ta"],
                "trading": "Alpaca Markets API",
            },
            "endpoints": {
                "backend": "http://localhost:3031",
                "frontend": "http://localhost:3000",
                "docs": "http://localhost:3031/docs",
                "openapi": "http://localhost:3031/openapi.json",
            },
        },
        "categories": tool_schema.get("categories", {}),
    }

    # Write the config
    output_file = Path(output_path)
    with open(output_file, "w") as f:
        json.dump(mcp_config, f, indent=2, ensure_ascii=False)

    print(f"✅ MCP config updated: {output_path}")
    print(f"   📦 Server: trading-quant-backend")
    print(f"   🔧 Tools: {mcp_config['metadata']['total_tools']}")
    print(f"   📅 Updated: {mcp_config['metadata']['generated_at']}")


def main():
    parser = argparse.ArgumentParser(description="Update mcp.json configuration")
    parser.add_argument("--schema", required=True, help="MCP tools schema JSON file")
    parser.add_argument("--output", default="mcp.json", help="Output mcp.json path")
    args = parser.parse_args()

    update_mcp_config(args.schema, args.output)


if __name__ == "__main__":
    main()
