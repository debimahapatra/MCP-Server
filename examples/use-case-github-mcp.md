# Use Case: GitHub MCP Server Integration

This document demonstrates how to use the deployed GitHub MCP server for common GitHub operations.

## Prerequisites

- GitHub MCP server deployed and running in Kubernetes
- GitHub Personal Access Token configured
- Node.js installed locally (for the example script)

## Use Case: GitHub Repository Information Tool

Create a simple tool that uses the GitHub MCP server to:
1. List repositories
2. Get repository details
3. List issues
4. Get file contents

## Option 1: Connect via kubectl exec (Direct stdio)

Since the MCP server runs on stdio, you can connect directly:

```bash
# Connect to the pod and interact with the MCP server
kubectl exec -it -n mcp-servers mcp-server-github-mcp-server-746d875df9-zvm4x -- sh
```

## Option 2: Create a Client Application

Create a Node.js client that connects to the MCP server via kubectl exec.
