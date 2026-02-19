# Update Atlassian MCP Server to Use @atlassian/mcp-remote

## Quick Steps

### Option 1: Update via UI (Easiest)

1. **Open your UI**: http://localhost:5173

2. **Find the server**: Look for `atlassian-mcp-server` in the list

3. **Undeploy first** (if currently deployed):
   - Click **"Undeploy"** button
   - Wait for it to stop

4. **Edit the server**:
   - Click **"Edit"** button on the server row
   - Change **Arguments**:
     - Remove: `@xuandev/atlassian-mcp`
     - Add: `@atlassian/mcp-remote`
   - Keep: `-y` as the first argument
   - Click **"Update Server"**

5. **Redeploy**:
   - Click **"Deploy"** button
   - Wait for deployment

### Option 2: Update via API

If you know your server ID:

```bash
# Get server ID first (check UI or database)
SERVER_ID="your-server-id-here"

# Update arguments
curl -X PUT http://localhost:3000/api/servers/$SERVER_ID \
  -H "Content-Type: application/json" \
  -d '{
    "arguments": ["-y", "@atlassian/mcp-remote"]
  }'
```

### Option 3: Delete and Recreate

1. **Delete** the old server from UI
2. **Create new** server with:
   - Name: `atlassian-mcp-server`
   - Command: `npx`
   - Arguments: `-y`, `@atlassian/mcp-remote`
   - Environment Variables: Same as before (ATLASSIAN_API_TOKEN, ATLASSIAN_SITE_URL, ATLASSIAN_EMAIL)
3. **Deploy**

---

## Verify the Update

After updating and redeploying:

```bash
# Check pod status
kubectl get pods -n mcp-servers -l app=mcp-server-atlassian-mcp-server

# Check logs
kubectl logs -n mcp-servers -l app=mcp-server-atlassian-mcp-server --tail=50
```

The pod should show `Running` status without errors.

---

## Environment Variables

The `@atlassian/mcp-remote` package may use different environment variable names. Check the package documentation, but typically:

- `ATLASSIAN_API_TOKEN` - Your API token
- `ATLASSIAN_SITE_URL` - Your site URL (e.g., `https://yourcompany.atlassian.net`)
- `ATLASSIAN_EMAIL` - Your email

If the package uses different variable names, update them in the UI when editing the server.
