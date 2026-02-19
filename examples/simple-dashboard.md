# Simple Use Case: GitHub Repository Dashboard

## What We'll Build

A simple web page that displays GitHub repository information using your deployed MCP server.

## Step-by-Step Implementation

### Option 1: Direct kubectl Integration (Simplest)

Create a simple script that queries the MCP server and displays results:

```bash
# File: query-github.sh
#!/bin/bash
OWNER=${1:-octocat}
REPO=${2:-Hello-World}

POD=$(kubectl get pods -n mcp-servers -l app=mcp-server-github-mcp-server -o jsonpath='{.items[0].metadata.name}')

echo "Repository: $OWNER/$REPO"
echo "Pod: $POD"
echo ""
echo "Note: Full MCP protocol interaction requires proper stdio handling."
echo "The MCP server is running and ready to accept connections."
```

### Option 2: Backend API Wrapper

Create a simple Express endpoint that wraps MCP server calls:

```javascript
// backend/src/routes/mcpProxy.js
const express = require('express');
const { spawn } = require('child_process');
const router = express.Router();

router.post('/github/repos', async (req, res) => {
  const { owner } = req.body;
  
  // Connect to MCP server via kubectl exec
  // Send MCP protocol messages
  // Return formatted results
  
  res.json({
    message: 'MCP server integration',
    owner: owner,
    note: 'Implementation needed'
  });
});

module.exports = router;
```

### Option 3: Simple HTML Dashboard

Create a basic HTML page that shows repository info:

```html
<!DOCTYPE html>
<html>
<head>
    <title>GitHub MCP Dashboard</title>
</head>
<body>
    <h1>GitHub Repository Dashboard</h1>
    <div id="repo-info">
        <p>Enter repository owner and name:</p>
        <input type="text" id="owner" placeholder="octocat">
        <input type="text" id="repo" placeholder="Hello-World">
        <button onclick="fetchRepoInfo()">Get Info</button>
    </div>
    <div id="results"></div>
</body>
</html>
```

## Recommended: Start with Verification

First, verify your MCP server is working:

```bash
# Check pod is running
kubectl get pods -n mcp-servers

# Check logs
kubectl logs -n mcp-servers -l app=mcp-server-github-mcp-server --tail=20

# Verify environment variables
kubectl exec -n mcp-servers <pod-name> -- env | grep GITHUB
```

## Next: Choose Your Approach

1. **Quick Test**: Use the simple scripts in this directory
2. **Web Integration**: Build a backend API wrapper
3. **Full Dashboard**: Create a complete web application

Which approach would you like to implement?
