# Available Atlassian MCP Server Packages

## The Problem
`@atlassian/mcp-remote` **does not exist** in npm registry (404 error).

## Available Options

### Option 1: @xuandev/atlassian-mcp (Recommended - Community)
**Package**: `@xuandev/atlassian-mcp`  
**Version**: 1.1.1  
**Status**: ✅ Available and maintained

**Configuration:**
- Command: `npx`
- Arguments: `-y`, `@xuandev/atlassian-mcp`
- Environment Variables:
  - `ATLASSIAN_API_TOKEN` (Secret)
  - `ATLASSIAN_SITE_URL`
  - `ATLASSIAN_EMAIL`

### Option 2: @ecubelabs/atlassian-mcp
**Package**: `@ecubelabs/atlassian-mcp`  
**Version**: 1.12.0  
**Status**: ✅ Available

### Option 3: atlassian-mcp
**Package**: `atlassian-mcp`  
**Version**: 0.1.5  
**Status**: ✅ Available (simpler name)

### Option 4: Official Atlassian Rovo MCP Server
**Type**: Cloud-based (not npm package)  
**Requires**: OAuth 2.1 setup  
**More complex**: Requires proxy setup with `mcp-remote`

---

## Recommended Fix

**Use `@xuandev/atlassian-mcp`** - it's the most popular and well-maintained option.

### Update Your Server Configuration:

1. **Go to UI**: http://localhost:5173
2. **Edit** `atlassian-mcp-server`
3. **Update Arguments**:
   - `-y`
   - `@xuandev/atlassian-mcp`
4. **Update Server**
5. **Undeploy** (if currently deployed)
6. **Deploy** again

---

## Why @atlassian/mcp-remote Doesn't Work

The official Atlassian MCP server is **cloud-based** and uses OAuth 2.1. It doesn't have a direct npm package. Instead, you need to:
1. Set up OAuth with Atlassian
2. Use `mcp-remote` as a proxy to connect to the cloud service

This is more complex than using a direct npm package like `@xuandev/atlassian-mcp`.
