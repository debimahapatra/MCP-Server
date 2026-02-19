# Fix for Atlassian MCP Server - Node.js Version Issue

## Problem

The `atlassian-mcp-server` package requires Node.js >= 25.2.1, but your Kubernetes pods use Node.js v20.20.0.

**Error:**
```
npm warn EBADENGINE required: { node: '>=25.2.1' }, current: { node: 'v20.20.0' }
```

## Solution: Use @xuandev/atlassian-mcp

This package works with Node.js >= 18.0.0, so it's compatible with your Node 20 setup.

### Configuration

| Field | Value |
|-------|-------|
| **Server Name** | `atlassian-mcp-server` |
| **Description** | `Atlassian MCP Server for Jira and Confluence` |
| **Server Type** | `stdio` |
| **Command** | `npx` |
| **Arguments** | `-y`<br>`@xuandev/atlassian-mcp` |

### Environment Variables

| Key | Value | Secret? |
|-----|-------|---------|
| `ATLASSIAN_SITE_URL` | `https://mahapatradebi17.atlassian.net` | ❌ No |
| `ATLASSIAN_EMAIL` | `mahapatradebi17@gmail.com` | ❌ No |
| `ATLASSIAN_API_TOKEN` | `your-api-token` | ✅ Yes |

**Note:** Use `ATLASSIAN_*` variables (not `JIRA_*`)

---

## Steps to Fix

1. **Open UI**: http://localhost:5173
2. **Edit** `atlassian-mcp-server`
3. **Update**:
   - **Command**: `npx`
   - **Arguments**: 
     - `-y`
     - `@xuandev/atlassian-mcp`
   - **Environment Variables**:
     - `ATLASSIAN_SITE_URL` = `https://mahapatradebi17.atlassian.net`
     - `ATLASSIAN_EMAIL` = `mahapatradebi17@gmail.com`
     - `ATLASSIAN_API_TOKEN` = `your-token` (mark as Secret)
4. Click **"Update Server"**
5. **Undeploy** (if deployed)
6. **Deploy** again

---

## Alternative: Upgrade Node.js Version

If you want to use `mcp-atlassian` (the renamed package), you need to upgrade the base image:

1. **Update `.env` file**:
   ```env
   MCP_BASE_IMAGE=node:25-alpine
   ```
   (or use a specific version like `node:25.2.1-alpine`)

2. **Restart backend** to pick up the new image

3. **Redeploy** the server

**Note:** This affects ALL MCP servers, so make sure Node 25 is compatible with your other servers too.

---

## Recommendation

**Use `@xuandev/atlassian-mcp`** - it's:
- ✅ Compatible with Node 20
- ✅ Actively maintained
- ✅ Uses API tokens (simpler)
- ✅ Supports both Jira and Confluence
