# Setting Up Atlassian MCP Server

This guide shows you how to create and deploy an Atlassian MCP server using your UI.

## Available Atlassian MCP Server Options

### Option 1: Official Atlassian MCP Remote (Recommended)
**Package**: `@atlassian/mcp-remote`  
**Features**: 
- Official Atlassian MCP server
- Supports Jira, Confluence, and other Atlassian products
- Cloud-based with secure authentication
- Production-ready

### Option 2: Official Atlassian Design System MCP
**Package**: `@atlaskit/ads-mcp`  
**Features**:
- Design tokens, icons, components
- Accessibility analysis
- Currently in Early Access

### Option 3: Official Atlassian Rovo MCP
**Package**: Cloud-based with OAuth 2.1  
**Features**:
- Supports Jira, Compass, Confluence
- Requires OAuth setup (more complex)

---

## Recommended Setup: Official Atlassian MCP Remote

### Prerequisites

1. **Atlassian API Token** (for Jira/Confluence)
   - Go to: https://id.atlassian.com/manage-profile/security/api-tokens
   - Click "Create API token"
   - Copy the token (you'll need it)

2. **Atlassian Site URL**
   - Your Atlassian Cloud site URL (e.g., `https://yourcompany.atlassian.net`)

3. **Atlassian Email**
   - Your Atlassian account email address

---

## Step-by-Step: Create Atlassian MCP Server via UI

### 1. Open Your UI
- Frontend: http://localhost:5173
- Backend: http://localhost:3000 (should be running)

### 2. Click "+ New Server"

### 3. Fill in the Form

| Field | Value | Notes |
|-------|-------|-------|
| **Server Name** | `atlassian-mcp-server` | Unique name for your server |
| **Description** | `MCP server for Atlassian Jira and Confluence` | Optional description |
| **Server Type** | `stdio` | Standard input/output communication |
| **Command** | `npx` | Node package executor |
| **Arguments** | `-y` | Auto-install flag |
| | `@atlassian/mcp-remote` | The official Atlassian MCP package |

**Arguments (add each on a new line):**
```
-y
@atlassian/mcp-remote
```

### 4. Add Environment Variables

Click "Add Environment Variable" for each:

| Key | Value | Secret? |
|-----|-------|---------|
| `ATLASSIAN_API_TOKEN` | `your-api-token-here` | ✅ Yes (check Secret) |
| `ATLASSIAN_SITE_URL` | `https://yourcompany.atlassian.net` | ❌ No |
| `ATLASSIAN_EMAIL` | `your-email@example.com` | ❌ No |

**Important**: 
- Replace `your-api-token-here` with your actual API token
- Replace `https://yourcompany.atlassian.net` with your Atlassian site URL
- Replace `your-email@example.com` with your Atlassian account email

### 5. Click "Create Server"

The server configuration will be saved to your database.

### 6. Deploy the Server

1. Find your new server in the list
2. Click **"Deploy"** button
3. Wait for deployment (check status)
4. The server will be deployed to Kubernetes

---

## Alternative: Official Atlassian Design System MCP

If you want to use the Design System MCP instead:

| Field | Value |
|-------|-------|
| **Server Name** | `atlassian-ads-mcp-server` |
| **Description** | `Atlassian Design System MCP server` |
| **Server Type** | `stdio` |
| **Command** | `npx` |
| **Arguments** | `-y`<br>`@atlaskit/ads-mcp` |
| **Environment Variables** | None required (or check package docs) |

---

## Verification

After deployment, verify the server is running:

```bash
# Check pod status
kubectl get pods -n mcp-servers -l app=mcp-server-atlassian-mcp-server

# Check logs
kubectl logs -n mcp-servers -l app=mcp-server-atlassian-mcp-server --tail=50
```

---

## What Tools Are Available?

The `@xuandev/atlassian-mcp` server provides:

### Jira Tools (38 tools)
- Create/update/delete issues
- Search issues
- Get issue details
- Manage comments, attachments
- Work with projects, boards, sprints
- And more...

### Confluence Tools (13 tools)
- Create/update pages
- Search content
- Get page details
- Manage spaces
- And more...

---

## Troubleshooting

### Error: "Package not found"
- Ensure you're using the correct package name: `@xuandev/atlassian-mcp`
- Check that `npx` can access npm registry

### Error: "Authentication failed"
- Verify your API token is correct
- Ensure your email matches your Atlassian account
- Check that the site URL is correct

### Pod stuck in CrashLoopBackOff
- Check logs: `kubectl logs -n mcp-servers <pod-name>`
- Verify environment variables are set correctly
- Ensure API token has proper permissions

### Environment Variables Not Working
- Make sure you marked `ATLASSIAN_API_TOKEN` as Secret
- Check Kubernetes secret: `kubectl get secret -n mcp-servers mcp-server-atlassian-mcp-server-secrets -o yaml`

---

## Next Steps

Once deployed, you can:
1. Use the MCP server from your applications
2. Query Jira issues and Confluence pages
3. Integrate with other tools that support MCP protocol

For more information, see:
- Package docs: https://www.npmjs.com/package/@xuandev/atlassian-mcp
- GitHub: https://github.com/xuanxt/atlassian-mcp
