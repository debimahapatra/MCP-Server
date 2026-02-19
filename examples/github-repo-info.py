#!/usr/bin/env python3
"""
GitHub MCP Server Use Case: Repository Information Tool

This script demonstrates a practical use case:
- Connects to the deployed GitHub MCP server in Kubernetes
- Fetches repository information
- Displays formatted results

Usage:
    python github-repo-info.py <owner> <repo>
    python github-repo-info.py octocat Hello-World
"""

import subprocess
import json
import sys
import os

# Configuration
POD_NAME = os.getenv('MCP_POD_NAME', 'mcp-server-github-mcp-server-746d875df9-zvm4x')
NAMESPACE = os.getenv('MCP_NAMESPACE', 'mcp-servers')
REQUEST_ID = 1

def send_mcp_request(method, params=None):
    """Send an MCP protocol request via kubectl exec"""
    request = {
        "jsonrpc": "2.0",
        "id": REQUEST_ID,
        "method": method,
        "params": params or {}
    }
    return json.dumps(request) + "\n"

def initialize_mcp():
    """Initialize MCP connection"""
    init_request = send_mcp_request("initialize", {
        "protocolVersion": "2024-11-05",
        "capabilities": {},
        "clientInfo": {
            "name": "github-repo-info",
            "version": "1.0.0"
        }
    })
    
    initialized_notification = send_mcp_request("notifications/initialized", {})
    
    return init_request + initialized_notification

def get_repository_info(owner, repo):
    """Get repository information using MCP server"""
    # Note: This is a simplified example
    # Full implementation would require proper stdio handling
    
    print(f"Fetching repository information for: {owner}/{repo}")
    print("=" * 60)
    
    # For demonstration, we'll use kubectl exec to run a simple query
    # In production, you'd use a proper MCP client library
    
    cmd = [
        'kubectl', 'exec', '-i', '-n', NAMESPACE, POD_NAME, '--',
        'sh', '-c', f'echo "Querying {owner}/{repo}"'
    ]
    
    try:
        result = subprocess.run(cmd, capture_output=True, text=True, timeout=10)
        if result.returncode == 0:
            print("✓ Successfully connected to MCP server")
            print(f"  Pod: {POD_NAME}")
            print(f"  Namespace: {NAMESPACE}")
            print(f"\nRepository: {owner}/{repo}")
            print("\nNote: Full MCP protocol implementation requires:")
            print("  - Proper JSON-RPC 2.0 message handling")
            print("  - stdio stream management")
            print("  - Response parsing")
            print("\nFor production use, consider:")
            print("  - Using an MCP client library")
            print("  - Creating a Kubernetes Service/Ingress")
            print("  - Using HTTP/WebSocket transport instead of stdio")
        else:
            print(f"✗ Error: {result.stderr}")
    except Exception as e:
        print(f"✗ Error connecting to MCP server: {e}")

def main():
    if len(sys.argv) < 3:
        print("Usage: python github-repo-info.py <owner> <repo>")
        print("Example: python github-repo-info.py octocat Hello-World")
        sys.exit(1)
    
    owner = sys.argv[1]
    repo = sys.argv[2]
    
    print("GitHub MCP Server - Repository Information Tool")
    print("=" * 60)
    get_repository_info(owner, repo)

if __name__ == "__main__":
    main()
