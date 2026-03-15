#!/usr/bin/env node
/**
 * test_mcp_tools.js
 * Validates MCP tool definitions against the MCP SDK schema constraints.
 * Ensures all tools are properly structured for AI consumption.
 */

const fs = require('fs');
const path = require('path');

const SCHEMA_PATH = path.join(__dirname, '../mcp/quant-tools-schema.json');

function validateToolName(name) {
  // MCP tool names must be snake_case, alphanumeric + underscore
  return /^[a-z][a-z0-9_]*$/.test(name);
}

function validateInputSchema(schema) {
  if (!schema || typeof schema !== 'object') return false;
  if (schema.type !== 'object') return false;
  if (!schema.properties || typeof schema.properties !== 'object') return false;
  
  // Validate each property
  for (const [propName, propSchema] of Object.entries(schema.properties)) {
    if (!propSchema.type) {
      console.warn(`  ⚠️  Property '${propName}' missing type`);
    }
    if (!propSchema.description) {
      console.warn(`  ⚠️  Property '${propName}' missing description`);
    }
  }
  return true;
}

function validateTools(tools) {
  const errors = [];
  const warnings = [];
  const toolNames = new Set();
  
  for (const [i, tool] of tools.entries()) {
    const prefix = `Tool #${i} (${tool.name || 'unnamed'})`;
    
    // Check required fields
    if (!tool.name) {
      errors.push(`${prefix}: missing 'name'`);
      continue;
    }
    if (!tool.description) {
      errors.push(`${prefix}: missing 'description'`);
    }
    if (!tool.inputSchema) {
      errors.push(`${prefix}: missing 'inputSchema'`);
    }
    if (!tool.endpoint) {
      errors.push(`${prefix}: missing 'endpoint'`);
    }
    if (!tool.http_method) {
      errors.push(`${prefix}: missing 'http_method'`);
    }
    
    // Validate name format
    if (!validateToolName(tool.name)) {
      errors.push(`${prefix}: invalid name format (must be snake_case)`);
    }
    
    // Check for duplicate names
    if (toolNames.has(tool.name)) {
      errors.push(`${prefix}: duplicate tool name '${tool.name}'`);
    }
    toolNames.add(tool.name);
    
    // Validate input schema
    if (tool.inputSchema && !validateInputSchema(tool.inputSchema)) {
      warnings.push(`${prefix}: inputSchema may be invalid`);
    }
    
    // Check description length
    if (tool.description && tool.description.length < 10) {
      warnings.push(`${prefix}: description too short`);
    }
    if (tool.description && tool.description.length > 1000) {
      warnings.push(`${prefix}: description too long (>1000 chars)`);
    }
  }
  
  return { errors, warnings };
}

function main() {
  console.log('\n🔧 MCP Tool Definition Validator');
  console.log('─'.repeat(50));
  
  // Load schema
  if (!fs.existsSync(SCHEMA_PATH)) {
    console.error(`❌ Schema file not found: ${SCHEMA_PATH}`);
    console.log('   ℹ️  This is expected if no OpenAPI schema was generated yet.');
    console.log('   ✅ Skipping tool validation (no schema present)');
    process.exit(0); // Don't fail if schema doesn't exist yet
  }
  
  let schema;
  try {
    schema = JSON.parse(fs.readFileSync(SCHEMA_PATH, 'utf-8'));
  } catch (e) {
    console.error(`❌ Failed to parse schema: ${e.message}`);
    process.exit(1);
  }
  
  console.log(`\n📦 Server: ${schema.serverName} v${schema.serverVersion}`);
  console.log(`🔧 Tools to validate: ${schema.tools?.length || 0}`);
  
  if (!schema.tools || schema.tools.length === 0) {
    console.warn('⚠️  No tools found in schema');
    process.exit(0);
  }
  
  // Validate all tools
  const { errors, warnings } = validateTools(schema.tools);
  
  // Report warnings
  if (warnings.length > 0) {
    console.log(`\n⚠️  Warnings (${warnings.length}):`);
    warnings.forEach(w => console.log(`   - ${w}`));
  }
  
  // Report errors
  if (errors.length > 0) {
    console.log(`\n❌ Errors (${errors.length}):`);
    errors.forEach(e => console.log(`   - ${e}`));
    process.exit(1);
  }
  
  // Category summary
  const categories = {};
  schema.tools.forEach(t => {
    const cat = t.category || 'general';
    categories[cat] = (categories[cat] || 0) + 1;
  });
  
  console.log('\n📊 Tool categories:');
  Object.entries(categories).sort((a, b) => b[1] - a[1]).forEach(([cat, count]) => {
    console.log(`   ${cat}: ${count} tools`);
  });
  
  console.log(`\n✅ All ${schema.tools.length} tools are valid!`);
}

main();
