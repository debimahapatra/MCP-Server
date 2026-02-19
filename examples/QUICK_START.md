# Quick Start: GitHub MCP Server Use Case

## What We Built

A simple dashboard that demonstrates using your deployed GitHub MCP server to query GitHub repositories.

## Files Created

1. **`github-dashboard.html`** - Simple web dashboard (open in browser)
2. **`backend/src/routes/mcpProxy.ts`** - Backend API endpoints for MCP server interaction
3. **`github-repo-info.py`** - Python script example
4. **`github-mcp-client.js`** - Node.js client example

## How to Use

### Step 1: Restart Backend Server

The backend now has new MCP proxy endpoints. Restart it:

```bash
cd backend
npm run dev
```

### Step 2: Open the Dashboard

Open `examples/github-dashboard.html` in your browser:

```bash
# Option 1: Double-click the file
# Option 2: Use a simple HTTP server
cd examples
python -m http.server 8080
# Then open http://localhost:8080/github-dashboard.html
```

### Step 3: Test the Use Case

1. The dashboard will check MCP server health automatically
2. Enter a GitHub owner (e.g., `octocat`) and repository name (e.g., `Hello-World`)
3. Click "Get Repository Info"
4. See the MCP server response

## API Endpoints

### Health Check
```bash
GET http://localhost:3000/api/mcp/github/health
```

### Get Repository Info
```bash
GET http://localhost:3000/api/mcp/github/repos/:owner
```

Example:
```bash
curl http://localhost:3000/api/mcp/github/repos/octocat
```

## What This Demonstrates

✅ **MCP Server Deployment**: Your GitHub MCP server is running in Kubernetes  
✅ **Connection**: Backend can connect to the MCP server pod  
✅ **API Integration**: REST API wraps MCP server functionality  
✅ **Web Interface**: Simple dashboard to interact with the MCP server  

## Next Steps

1. **Full MCP Protocol**: Implement proper JSON-RPC 2.0 stdio handling
2. **More Features**: Add endpoints for issues, PRs, commits, etc.
3. **Real Data**: Connect to actual GitHub API via MCP server
4. **Enhanced UI**: Build a full-featured dashboard

## Current Limitations

- The MCP proxy currently returns metadata about the server
- Full MCP protocol implementation requires proper stdio stream handling
- For production, consider using HTTP/WebSocket transport instead of stdio

## Try It Now!

1. Restart your backend
2. Open `examples/github-dashboard.html`
3. Check the MCP server status
4. Query a repository

Your MCP server is ready to use! 🚀
