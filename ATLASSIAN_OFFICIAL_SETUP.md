# Official Atlassian Remote MCP Server Setup

## Overview

The official Atlassian MCP server uses `mcp-remote` (no `@` scope) and connects to Atlassian's cloud service via SSE (Server-Sent Events).

## Configuration

### Server Details

| Field | Value |
|-------|-------|
| **Server Name** | `atlassian-mcp-server` |
| **Description** | `Official Atlassian Remote MCP Server` |
| **Server Type** | `sse` ⚠️ **Important: Use SSE, not stdio** |
| **Command** | `npx` |
| **Arguments** | `-y`<br>`mcp-remote`<br>`https://mcp.atlassian.com/v1/sse` |

### Environment Variables

**Note**: The official Atlassian Remote server uses **OAuth 2.1** authentication, which triggers a browser login. You may not need API token environment variables like the community package.

However, if you need to configure it, check the `mcp-remote` package documentation for any required environment variables.

---

## Step-by-Step Setup

### 1. Update Server Configuration

1. **Open UI**: http://localhost:5173
2. **Find** `atlassian-mcp-server` and click **"Edit"**
3. **Update fields**:
   - **Server Type**: Change to `sse` (not stdio!)
   - **Command**: `npx`
   - **Arguments** (3 lines):
     - `-y`
     - `mcp-remote`
     - `https://mcp.atlassian.com/v1/sse`
4. **Environment Variables**: 
   - You may not need the API token variables for OAuth-based auth
   - Check `mcp-remote` docs for any required env vars
5. Click **"Update Server"**

### 2. Undeploy and Redeploy

1. Click **"Undeploy"** (if currently deployed)
2. Wait for it to stop
3. Click **"Deploy"** again

---

## Important Notes

### Server Type: SSE vs Stdio

- **SSE (Server-Sent Events)**: Used for HTTP-based MCP servers
- **Stdio**: Used for command-line MCP servers

The official Atlassian server uses SSE, so make sure to set **Server Type** to `sse`.

### OAuth Authentication

The official server uses OAuth 2.1, which means:
- It will trigger a browser login when first accessed
- You may need to configure OAuth credentials
- Check Atlassian's documentation for OAuth setup

### Alternative: Community Package

If OAuth setup is too complex, you can use the community package:
- Package: `@xuandev/atlassian-mcp`
- Server Type: `stdio`
- Uses API token (simpler)

---

## Verification

After deployment, check the pod:

```bash
# Check pod status
kubectl get pods -n mcp-servers -l app=mcp-server-atlassian-mcp-server

# Check logs
kubectl logs -n mcp-servers -l app=mcp-server-atlassian-mcp-server --tail=50
```

The pod should show `Running` status. If you see OAuth-related messages, that's expected for the official server.

---

## Troubleshooting

### Error: "Cannot connect to SSE endpoint"
- Verify the URL: `https://mcp.atlassian.com/v1/sse`
- Check network connectivity from the pod
- Ensure Server Type is set to `sse`

### OAuth Issues
- Check Atlassian's OAuth documentation
- Verify you have proper Atlassian account permissions
- May need to configure OAuth client credentials

### Package Not Found
- Ensure you're using `mcp-remote` (no `@` scope)
- The package should be available via `npx -y mcp-remote`
