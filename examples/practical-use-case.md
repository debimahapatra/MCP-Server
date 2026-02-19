# Practical Use Case: GitHub Repository Dashboard

## Overview

Create a simple web dashboard that uses your deployed GitHub MCP server to display repository information.

## Use Case: Repository Status Dashboard

**Goal**: Build a dashboard that shows:
- Repository list for a GitHub user/organization
- Repository statistics (stars, forks, issues)
- Recent activity
- Issue summaries

## Architecture

```
Web Dashboard (Frontend)
    ↓
Backend API (Node.js/Express)
    ↓
Kubernetes Service (exposes MCP server)
    ↓
GitHub MCP Server Pod (stdio)
    ↓
GitHub API
```

## Implementation Steps

### Step 1: Create a Kubernetes Service

Expose the MCP server pod via a Service so we can connect to it:

```yaml
apiVersion: v1
kind: Service
metadata:
  name: github-mcp-server-service
  namespace: mcp-servers
spec:
  selector:
    app: mcp-server-github-mcp-server
  ports:
    - protocol: TCP
      port: 8080
      targetPort: 8080
  type: ClusterIP
```

### Step 2: Create a Backend Proxy

Since stdio MCP servers need special handling, create a backend service that:
- Connects to the MCP server via kubectl exec or a sidecar
- Translates HTTP requests to MCP protocol messages
- Returns JSON responses

### Step 3: Build the Dashboard

Create a simple React/Vue dashboard that calls your backend API.

## Quick Start: Simple Query Script

For now, here's a simple way to interact with your MCP server:

```bash
# Get pod name
POD=$(kubectl get pods -n mcp-servers -l app=mcp-server-github-mcp-server -o jsonpath='{.items[0].metadata.name}')

# Connect interactively
kubectl exec -it -n mcp-servers $POD -- sh

# Inside the pod, the MCP server is already running
# You can interact with it via stdin/stdout
```

## Example: List Repositories

Create a script that uses kubectl exec to send MCP messages:

```bash
#!/bin/bash
POD="mcp-server-github-mcp-server-746d875df9-zvm4x"
NAMESPACE="mcp-servers"
OWNER="octocat"

# Send MCP initialize request
echo '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2024-11-05","capabilities":{},"clientInfo":{"name":"test-client","version":"1.0.0"}}}' | \
kubectl exec -i -n $NAMESPACE $POD -- npx -y @modelcontextprotocol/server-github
```

## Next Steps

1. **Create a Service**: Expose the MCP server via Kubernetes Service
2. **Build HTTP Proxy**: Create a backend that translates HTTP → MCP protocol
3. **Create Dashboard**: Build a simple UI to display repository information
4. **Add More Features**: Extend to issues, PRs, commits, etc.

## Alternative: Use HTTP-based MCP Server

For easier integration, consider deploying an HTTP-based MCP server instead of stdio:

- Easier to connect from web applications
- Standard REST API
- Better for production use cases
