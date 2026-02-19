# Atlassian MCP Server Setup (atlassian-mcp-server package)

## Package Information

**Package**: `atlassian-mcp-server` (no `@` scope)  
**Type**: Stdio-based MCP server  
**Authentication**: API Token (simpler than OAuth)

## Configuration

### Server Details

| Field | Value |
|-------|-------|
| **Server Name** | `atlassian-mcp-server` |
| **Description** | `Atlassian MCP Server for Jira` |
| **Server Type** | `stdio` |
| **Command** | `npx` |
| **Arguments** | `-y`<br>`atlassian-mcp-server` |

### Environment Variables

| Key | Value | Secret? |
|-----|-------|---------|
| `JIRA_SITE` | `your-domain.atlassian.net` | ❌ No |
| `JIRA_EMAIL` | `your-email@example.com` | ❌ No |
| `JIRA_API_TOKEN` | `your_token` | ✅ Yes (mark as Secret) |

**Important**: 
- Replace `your-domain.atlassian.net` with your actual Atlassian site (e.g., `mahapatradebi17.atlassian.net`)
- Replace `your-email@example.com` with your Atlassian account email
- Replace `your_token` with your actual API token

---

## Step-by-Step Setup

### 1. Get Your Atlassian API Token

1. Go to: https://id.atlassian.com/manage-profile/security/api-tokens
2. Click **"Create API token"**
3. Copy the token (you'll need it)

### 2. Configure Server in UI

1. **Open UI**: http://localhost:5173
2. **Find** `atlassian-mcp-server` and click **"Edit"**
3. **Update fields**:
   - **Server Type**: `stdio`
   - **Command**: `npx`
   - **Arguments** (2 lines):
     - `-y`
     - `atlassian-mcp-server`
4. **Environment Variables** (add/update 3):
   - `JIRA_SITE` = `mahapatradebi17.atlassian.net` (your domain, no `https://`)
   - `JIRA_EMAIL` = `mahapatradebi17@gmail.com` (your email)
   - `JIRA_API_TOKEN` = `your-api-token` (mark as Secret ✅)
5. Click **"Update Server"**

### 3. Deploy

1. Click **"Undeploy"** (if currently deployed)
2. Wait for it to stop
3. Click **"Deploy"** again

---

## Important Notes

### Site URL Format

- ✅ Correct: `mahapatradebi17.atlassian.net` (no `https://`, no trailing `/`)
- ❌ Wrong: `https://mahapatradebi17.atlassian.net/`
- ❌ Wrong: `mahapatradebi17.atlassian.net/`

### Environment Variable Names

This package uses:
- `JIRA_SITE` (not `ATLASSIAN_SITE_URL`)
- `JIRA_EMAIL` (not `ATLASSIAN_EMAIL`)
- `JIRA_API_TOKEN` (not `ATLASSIAN_API_TOKEN`)

Make sure to use the exact variable names shown above.

---

## Verification

After deployment:

```bash
# Check pod status
kubectl get pods -n mcp-servers -l app=mcp-server-atlassian-mcp-server

# Check logs
kubectl logs -n mcp-servers -l app=mcp-server-atlassian-mcp-server --tail=50
```

The pod should show `Running` status without errors.

---

## Comparison with Other Options

| Package | Type | Auth | Complexity |
|---------|------|------|------------|
| `atlassian-mcp-server` | stdio | API Token | ⭐ Simple |
| `@xuandev/atlassian-mcp` | stdio | API Token | ⭐ Simple |
| `mcp-remote` + SSE | sse | OAuth | ⭐⭐⭐ Complex |

This `atlassian-mcp-server` package is similar to `@xuandev/atlassian-mcp` but uses different environment variable names (`JIRA_*` instead of `ATLASSIAN_*`).
