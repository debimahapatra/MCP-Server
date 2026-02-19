# MCP Server Use Cases

This directory contains examples demonstrating how to use the deployed MCP servers.

## GitHub MCP Server Use Cases

### Use Case 1: Repository Information Tool

**Goal**: Create a tool that fetches GitHub repository information using the deployed MCP server.

**Features**:
- List repositories for a user/organization
- Get repository details (description, stars, forks, etc.)
- List issues and pull requests
- Get file contents from repositories

### Use Case 2: Automated Issue Tracker

**Goal**: Monitor GitHub repositories and track issues automatically.

**Features**:
- Query issues by label, assignee, or status
- Create new issues programmatically
- Update issue status
- Generate reports

### Use Case 3: Code Review Assistant

**Goal**: Use MCP server to assist with code reviews.

**Features**:
- Fetch pull request details
- Get file diffs
- Check commit history
- Validate code against repository standards

## How to Use

### Prerequisites

1. **MCP Server Deployed**: Ensure your GitHub MCP server is running in Kubernetes
   ```bash
   kubectl get pods -n mcp-servers
   ```

2. **GitHub Token**: Your GitHub Personal Access Token should be configured as a secret in Kubernetes
   ```bash
   kubectl get secret -n mcp-servers mcp-server-github-mcp-server-secrets
   ```

### Connecting to the MCP Server

Since the MCP server runs on stdio, you have several options:

#### Option 1: Direct kubectl exec (for testing)

```bash
# Connect interactively
kubectl exec -it -n mcp-servers <pod-name> -- sh

# Then run the MCP server command
npx -y @modelcontextprotocol/server-github
```

#### Option 2: Use the example client script

```bash
cd examples
node github-mcp-client.js list-repos octocat
```

#### Option 3: Create a Kubernetes Job

Create a Kubernetes Job that connects to the MCP server and performs operations.

## Example: List Repositories

```bash
# Get pod name
POD=$(kubectl get pods -n mcp-servers -l app=mcp-server-github-mcp-server -o jsonpath='{.items[0].metadata.name}')

# Connect and query
kubectl exec -n mcp-servers $POD -- \
  sh -c 'echo "MCP request here" | npx -y @modelcontextprotocol/server-github'
```

## MCP Protocol Basics

The MCP (Model Context Protocol) uses JSON-RPC 2.0:

**Initialize**:
```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "initialize",
  "params": {
    "protocolVersion": "2024-11-05",
    "capabilities": {},
    "clientInfo": {
      "name": "my-client",
      "version": "1.0.0"
    }
  }
}
```

**Call Tool**:
```json
{
  "jsonrpc": "2.0",
  "id": 2,
  "method": "tools/call",
  "params": {
    "name": "list_repositories",
    "arguments": {
      "owner": "octocat"
    }
  }
}
```

## Next Steps

1. **Create a Web Interface**: Build a simple web UI that connects to the MCP server
2. **Automated Workflows**: Create Kubernetes CronJobs that use the MCP server
3. **Integration**: Integrate with CI/CD pipelines to automate GitHub operations
4. **Monitoring**: Set up monitoring and alerting based on GitHub repository events

## Resources

- [MCP Protocol Specification](https://modelcontextprotocol.io)
- [GitHub MCP Server Documentation](https://github.com/modelcontextprotocol/servers/tree/main/src/github)
- [Kubernetes Exec Documentation](https://kubernetes.io/docs/reference/generated/kubectl/kubectl-commands#exec)
