#!/bin/bash
# Simple script to query GitHub MCP server via kubectl exec
# This demonstrates a basic use case: getting repository information

POD_NAME="mcp-server-github-mcp-server-746d875df9-zvm4x"
NAMESPACE="mcp-servers"
OWNER="${1:-octocat}"  # Default to GitHub's example user
REPO="${2:-Hello-World}"  # Default repository

echo "Querying GitHub MCP Server..."
echo "Repository: $OWNER/$REPO"
echo ""

# Example: Get repository information
# Note: This is a simplified example. Full MCP protocol requires proper JSON-RPC messages
kubectl exec -n $NAMESPACE $POD_NAME -- \
  sh -c "echo '{\"jsonrpc\":\"2.0\",\"id\":1,\"method\":\"tools/call\",\"params\":{\"name\":\"get_repository\",\"arguments\":{\"owner\":\"$OWNER\",\"repo\":\"$REPO\"}}}' | npx -y @modelcontextprotocol/server-github"

echo ""
echo "Done!"
