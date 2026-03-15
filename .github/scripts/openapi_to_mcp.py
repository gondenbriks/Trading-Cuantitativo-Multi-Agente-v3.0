#!/usr/bin/env python3
"""
openapi_to_mcp.py
Converts FastAPI OpenAPI schema → MCP (Model Context Protocol) tool definitions.
Auto-maps all /api endpoints to MCP tools callable by AI agents.
"""

import json
import argparse
import sys
from pathlib import Path
from typing import Any


def openapi_type_to_mcp(openapi_type: str, openapi_format: str = "") -> str:
    """Convert OpenAPI types to MCP-compatible types."""
    type_map = {
        "integer": "number",
        "number": "number",
        "string": "string",
        "boolean": "boolean",
        "array": "array",
        "object": "object",
    }
    return type_map.get(openapi_type, "string")


def extract_description(operation: dict) -> str:
    """Extract meaningful description from operation."""
    if "description" in operation:
        return operation["description"]
    if "summary" in operation:
        return operation["summary"]
    return "No description provided"


def resolve_ref(schema: dict, components: dict) -> dict:
    """Resolve $ref references in the schema."""
    if "$ref" in schema:
        ref_path = schema["$ref"].replace("#/components/schemas/", "")
        return components.get("schemas", {}).get(ref_path, {})
    return schema


def build_input_schema(operation: dict, components: dict) -> dict:
    """Build MCP-compatible input schema from OpenAPI operation."""
    properties = {}
    required = []

    # Handle request body
    if "requestBody" in operation:
        content = operation["requestBody"].get("content", {})
        json_content = content.get("application/json", {})
        if "schema" in json_content:
            body_schema = resolve_ref(json_content["schema"], components)
            if "properties" in body_schema:
                for prop_name, prop_schema in body_schema["properties"].items():
                    resolved = resolve_ref(prop_schema, components)
                    properties[prop_name] = {
                        "type": openapi_type_to_mcp(resolved.get("type", "string")),
                        "description": resolved.get("description", prop_name),
                    }
                    if "default" in resolved:
                        properties[prop_name]["default"] = resolved["default"]
                    if "enum" in resolved:
                        properties[prop_name]["enum"] = resolved["enum"]
            if "required" in body_schema:
                required.extend(body_schema["required"])

    # Handle path/query parameters
    for param in operation.get("parameters", []):
        param_schema = param.get("schema", {})
        properties[param["name"]] = {
            "type": openapi_type_to_mcp(param_schema.get("type", "string")),
            "description": param.get("description", param["name"]),
        }
        if param.get("required", False):
            required.append(param["name"])

    return {
        "type": "object",
        "properties": properties,
        "required": required,
    }


def categorize_tool(path: str, operation: dict) -> str:
    """Categorize tool based on API path."""
    path_lower = path.lower()
    if "/sentiment" in path_lower or "/finbert" in path_lower:
        return "sentiment_analysis"
    elif "/rag" in path_lower:
        return "rag_system"
    elif "/transcribe" in path_lower or "/whisper" in path_lower:
        return "audio_transcription"
    elif "/trading" in path_lower or "/alpaca" in path_lower:
        return "live_trading"
    elif "/pipeline" in path_lower:
        return "pipeline"
    elif "/rules" in path_lower:
        return "rule_extraction"
    elif "/validation" in path_lower or "/monkey" in path_lower:
        return "validation"
    elif "/money" in path_lower or "/kelly" in path_lower:
        return "money_management"
    elif "/gp" in path_lower or "/genetic" in path_lower:
        return "genetic_programming"
    elif "/data" in path_lower or "/indicators" in path_lower:
        return "market_data"
    elif "/health" in path_lower:
        return "health"
    return "general"


def openapi_to_mcp_tools(openapi_schema: dict, server_name: str) -> dict:
    """Convert full OpenAPI schema to MCP tool definitions."""
    tools = []
    components = openapi_schema.get("components", {})

    for path, path_item in openapi_schema.get("paths", {}).items():
        for method, operation in path_item.items():
            if method not in ("get", "post", "put", "delete", "patch"):
                continue

            # Generate tool name from path
            tool_name = path.strip("/").replace("/", "_").replace("-", "_")
            if method != "get":
                tool_name = f"{method}_{tool_name}"

            # Skip test/docs endpoints
            if any(skip in path for skip in ["/docs", "/redoc", "/openapi"]):
                continue

            tool = {
                "name": tool_name,
                "description": extract_description(operation),
                "category": categorize_tool(path, operation),
                "http_method": method.upper(),
                "endpoint": path,
                "inputSchema": build_input_schema(operation, components),
                "tags": operation.get("tags", []),
            }
            tools.append(tool)

    return {
        "mcpVersion": "1.0",
        "serverName": server_name,
        "serverVersion": openapi_schema.get("info", {}).get("version", "3.0.0"),
        "description": openapi_schema.get("info", {}).get(
            "description",
            "Trading Cuantitativo Multi-Agente API"
        ),
        "baseUrl": "http://localhost:3031",
        "tools": tools,
        "categories": {
            "sentiment_analysis": "FinBERT sentiment analysis tools",
            "rag_system": "RAG document retrieval tools",
            "audio_transcription": "Whisper audio transcription tools",
            "live_trading": "Alpaca live trading tools",
            "pipeline": "Full analysis pipeline tools",
            "rule_extraction": "Antolí decision tree rule extraction",
            "validation": "Strategy validation (WRC, SPA, CPCV)",
            "money_management": "Kelly/Vince/Risk Parity tools",
            "genetic_programming": "NSGA-II evolution tools",
            "market_data": "Market data and indicators",
            "health": "Service health monitoring",
        },
        "metadata": {
            "generated_at": __import__("datetime").datetime.utcnow().isoformat() + "Z",
            "total_tools": len(tools),
            "generator": "openapi_to_mcp.py",
        },
    }


def main():
    parser = argparse.ArgumentParser(description="Convert OpenAPI schema to MCP tools")
    parser.add_argument("--input", required=True, help="Input OpenAPI JSON file")
    parser.add_argument("--output", required=True, help="Output MCP schema JSON file")
    parser.add_argument("--server-name", default="trading-quant-mcp", help="MCP server name")
    args = parser.parse_args()

    input_path = Path(args.input)
    if not input_path.exists():
        print(f"❌ Input file not found: {args.input}", file=sys.stderr)
        sys.exit(1)

    with open(input_path) as f:
        openapi_schema = json.load(f)

    mcp_schema = openapi_to_mcp_tools(openapi_schema, args.server_name)

    output_path = Path(args.output)
    output_path.parent.mkdir(parents=True, exist_ok=True)
    with open(output_path, "w") as f:
        json.dump(mcp_schema, f, indent=2, ensure_ascii=False)

    print(f"✅ MCP schema generated: {args.output}")
    print(f"   📊 Total tools: {mcp_schema['metadata']['total_tools']}")
    for category in mcp_schema["categories"]:
        count = sum(1 for t in mcp_schema["tools"] if t["category"] == category)
        if count > 0:
            print(f"   🔧 {category}: {count} tools")


if __name__ == "__main__":
    main()
