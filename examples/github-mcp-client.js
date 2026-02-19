/**
 * GitHub MCP Server Client Example
 * 
 * This script demonstrates how to use the deployed GitHub MCP server
 * to interact with GitHub repositories.
 * 
 * Usage:
 *   node github-mcp-client.js <command> [args...]
 * 
 * Commands:
 *   list-repos [owner]     - List repositories for a user/org
 *   repo-info <owner>/<repo> - Get repository information
 *   list-issues <owner>/<repo> - List issues for a repository
 *   get-file <owner>/<repo> <path> - Get file contents
 */

const { spawn } = require('child_process');
const readline = require('readline');

// MCP Protocol helpers
class MCPClient {
  constructor() {
    this.requestId = 1;
  }

  // Send MCP request
  sendRequest(method, params = {}) {
    const request = {
      jsonrpc: '2.0',
      id: this.requestId++,
      method,
      params,
    };
    return JSON.stringify(request) + '\n';
  }

  // Parse MCP response
  parseResponse(data) {
    try {
      return JSON.parse(data.toString().trim());
    } catch (e) {
      return null;
    }
  }
}

// Connect to MCP server via kubectl exec
function connectToMCPServer() {
  const podName = process.env.MCP_POD_NAME || 'mcp-server-github-mcp-server-746d875df9-zvm4x';
  const namespace = process.env.MCP_NAMESPACE || 'mcp-servers';
  
  console.log(`Connecting to MCP server pod: ${podName} in namespace ${namespace}`);
  
  // Execute the MCP server command via kubectl
  const kubectl = spawn('kubectl', [
    'exec', '-i', '-n', namespace, podName,
    '--', 'npx', '-y', '@modelcontextprotocol/server-github'
  ], {
    stdio: ['pipe', 'pipe', 'pipe'],
    env: {
      ...process.env,
      GITHUB_PERSONAL_ACCESS_TOKEN: process.env.GITHUB_PERSONAL_ACCESS_TOKEN,
    },
  });

  return kubectl;
}

// Initialize MCP connection
async function initializeMCP(kubectl) {
  return new Promise((resolve, reject) => {
    const client = new MCPClient();
    let initialized = false;

    const rl = readline.createInterface({
      input: kubectl.stdout,
      output: kubectl.stdin,
    });

    // Send initialize request
    const initRequest = client.sendRequest('initialize', {
      protocolVersion: '2024-11-05',
      capabilities: {},
      clientInfo: {
        name: 'github-mcp-client',
        version: '1.0.0',
      },
    });

    kubectl.stdin.write(initRequest);

    rl.on('line', (line) => {
      const response = client.parseResponse(line);
      if (response && response.id === 1 && !initialized) {
        initialized = true;
        // Send initialized notification
        kubectl.stdin.write(client.sendRequest('notifications/initialized', {}));
        resolve({ client, kubectl, rl });
      }
    });

    kubectl.on('error', reject);
    setTimeout(() => {
      if (!initialized) reject(new Error('Timeout initializing MCP'));
    }, 5000);
  });
}

// List repositories
async function listRepositories(client, kubectl, owner) {
  return new Promise((resolve, reject) => {
    const request = client.sendRequest('tools/call', {
      name: 'list_repositories',
      arguments: {
        owner: owner || 'octocat', // Default to GitHub's example user
      },
    });

    kubectl.stdin.write(request);

    const timeout = setTimeout(() => {
      reject(new Error('Timeout waiting for response'));
    }, 10000);

    kubectl.stdout.once('data', (data) => {
      clearTimeout(timeout);
      const response = client.parseResponse(data);
      if (response && response.result) {
        resolve(response.result);
      } else {
        reject(new Error('Invalid response'));
      }
    });
  });
}

// Main function
async function main() {
  const command = process.argv[2];
  const args = process.argv.slice(3);

  if (!command) {
    console.log('Usage: node github-mcp-client.js <command> [args...]');
    console.log('\nCommands:');
    console.log('  list-repos [owner]     - List repositories');
    console.log('  repo-info <owner>/<repo> - Get repository info');
    console.log('  list-issues <owner>/<repo> - List issues');
    console.log('  get-file <owner>/<repo> <path> - Get file contents');
    process.exit(1);
  }

  try {
    const kubectl = connectToMCPServer();
    const { client } = await initializeMCP(kubectl);

    switch (command) {
      case 'list-repos':
        const owner = args[0] || 'octocat';
        console.log(`Listing repositories for: ${owner}`);
        const repos = await listRepositories(client, kubectl, owner);
        console.log(JSON.stringify(repos, null, 2));
        break;

      default:
        console.log(`Unknown command: ${command}`);
        process.exit(1);
    }

    kubectl.kill();
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}

module.exports = { MCPClient, connectToMCPServer };
