# Testing Guide: GitHub MCP Server Use Case

## Quick Test Steps

### 1. Verify Backend is Running
```bash
curl http://localhost:3000/health
```
Should return: `{"status":"ok","message":"MCP Server Manager API is running","database":"connected"}`

### 2. Check MCP Server Health
```bash
curl http://localhost:3000/api/mcp/github/health
```
Should return: `{"status":"ok","pod":"mcp-server-github-mcp-server-...","phase":"Running","namespace":"mcp-servers"}`

### 3. Test Repository Query
```bash
curl http://localhost:3000/api/mcp/github/repos/octocat
```
Should return information about the MCP server connection.

### 4. Use the Dashboard

1. **Open the dashboard:**
   - Navigate to: `D:\Private\AIML Projects\MCP Server\examples\github-dashboard.html`
   - Or if using HTTP server: `http://localhost:8080/github-dashboard.html`

2. **Check Status:**
   - The dashboard automatically checks MCP server health on load
   - Should show: "✓ Running (Running)" in green

3. **Query a Repository:**
   - Owner: `octocat` (or any GitHub username)
   - Repository: `Hello-World` (or any repository name)
   - Click "Get Repository Info"
   - See the response showing pod information

## Testing via kubectl (Direct MCP Server Interaction)

### Option 1: Check Pod Logs
```bash
# Get pod name
POD=$(kubectl get pods -n mcp-servers -l app=mcp-server-github-mcp-server -o jsonpath='{.items[0].metadata.name}')

# View logs
kubectl logs -n mcp-servers $POD --tail=20
```

### Option 2: Connect Interactively
```bash
# Get pod name
POD=$(kubectl get pods -n mcp-servers -l app=mcp-server-github-mcp-server -o jsonpath='{.items[0].metadata.name}')

# Connect to pod
kubectl exec -it -n mcp-servers $POD -- sh
```

Inside the pod, the MCP server is already running. You can interact with it via stdin/stdout.

## Testing via API (Current Implementation)

The current implementation shows:
- ✅ MCP server is deployed and running
- ✅ Backend can connect to the pod
- ✅ Health check works
- ⚠️ Full MCP protocol interaction requires stdio stream handling

## Next Steps for Full Testing

To actually query GitHub repositories, you need to:

1. **Implement MCP Protocol Handler:**
   - Send JSON-RPC 2.0 messages via stdio
   - Parse responses
   - Handle the MCP protocol flow

2. **Or Use HTTP-based MCP Server:**
   - Deploy an HTTP MCP server instead of stdio
   - Easier to integrate with web applications
   - Standard REST API

## Current Test Results

✅ **What Works:**
- MCP server deployment
- Pod is running
- Health check endpoint
- Dashboard can connect to backend
- Backend can find the pod

⚠️ **What Needs Implementation:**
- Full MCP protocol stdio handling
- Actual GitHub API queries via MCP
- Response parsing and display

## Quick Test Commands

```bash
# 1. Check backend health
curl http://localhost:3000/health

# 2. Check MCP server health
curl http://localhost:3000/api/mcp/github/health

# 3. Query repository (returns connection info)
curl http://localhost:3000/api/mcp/github/repos/octocat

# 4. Check pod directly
kubectl get pods -n mcp-servers
kubectl logs -n mcp-servers -l app=mcp-server-github-mcp-server --tail=10
```

## Expected Results

**Health Check:**
```json
{
  "status": "ok",
  "pod": "mcp-server-github-mcp-server-746d875df9-zvm4x",
  "phase": "Running",
  "namespace": "mcp-servers"
}
```

**Repository Query:**
```json
{
  "success": true,
  "message": "GitHub MCP server is running",
  "pod": "mcp-server-github-mcp-server-746d875df9-zvm4x",
  "owner": "octocat",
  "note": "Full MCP protocol integration requires stdio stream handling..."
}
```

Try these commands to verify everything is working!
