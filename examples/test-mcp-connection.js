/**
 * Test MCP Server Connection
 * 
 * This script demonstrates how to connect to the deployed MCP server
 * and send MCP protocol messages to query GitHub repositories.
 * 
 * Usage: node test-mcp-connection.js <owner> <repo>
 */

const { spawn } = require('child_process');
const readline = require('readline');

const POD_NAME = process.env.MCP_POD_NAME || 'mcp-server-github-mcp-server-746d875df9-zvm4x';
const NAMESPACE = process.env.MCP_NAMESPACE || 'mcp-servers';
const [owner, repo] = process.argv.slice(2);

if (!owner || !repo) {
  console.log('Usage: node test-mcp-connection.js <owner> <repo>');
  console.log('Example: node test-mcp-connection.js debimahapatra JIRA-Chatbot');
  process.exit(1);
}

console.log(`Connecting to MCP server pod: ${POD_NAME}`);
console.log(`Querying repository: ${owner}/${repo}\n`);

// Spawn kubectl exec to connect to the MCP server
const kubectl = spawn('kubectl', [
  'exec', '-i', '-n', NAMESPACE, POD_NAME, '--',
  'npx', '-y', '@modelcontextprotocol/server-github'
], {
  stdio: ['pipe', 'pipe', 'pipe'],
  env: {
    ...process.env,
    GITHUB_PERSONAL_ACCESS_TOKEN: process.env.GITHUB_PERSONAL_ACCESS_TOKEN,
  },
});

let requestId = 1;
const responses = {};

// Handle stdout (MCP server responses)
kubectl.stdout.on('data', (data) => {
  const lines = data.toString().split('\n').filter(line => line.trim());
  lines.forEach(line => {
    try {
      const response = JSON.parse(line);
      if (response.id) {
        responses[response.id] = response;
        console.log('📥 Response:', JSON.stringify(response, null, 2));
      }
    } catch (e) {
      // Not JSON, might be log output
      if (line.includes('GitHub MCP Server')) {
        console.log('ℹ️  Server:', line);
      }
    }
  });
});

// Handle stderr
kubectl.stderr.on('data', (data) => {
  console.error('⚠️  Error:', data.toString());
});

kubectl.on('close', (code) => {
  console.log(`\nProcess exited with code ${code}`);
  process.exit(code);
});

// Send MCP initialize request
function sendInitialize() {
  const request = {
    jsonrpc: '2.0',
    id: requestId++,
    method: 'initialize',
    params: {
      protocolVersion: '2024-11-05',
      capabilities: {},
      clientInfo: {
        name: 'test-client',
        version: '1.0.0',
      },
    },
  };
  
  console.log('📤 Sending initialize request...');
  kubectl.stdin.write(JSON.stringify(request) + '\n');
}

// Send initialized notification
function sendInitialized() {
  const notification = {
    jsonrpc: '2.0',
    method: 'notifications/initialized',
    params: {},
  };
  
  console.log('📤 Sending initialized notification...');
  kubectl.stdin.write(JSON.stringify(notification) + '\n');
}

// Query repository
function queryRepository() {
  const request = {
    jsonrpc: '2.0',
    id: requestId++,
    method: 'tools/call',
    params: {
      name: 'get_repository',
      arguments: {
        owner: owner,
        repo: repo,
      },
    },
  };
  
  console.log(`\n📤 Querying repository: ${owner}/${repo}...`);
  kubectl.stdin.write(JSON.stringify(request) + '\n');
  
  // Wait for response, then exit
  setTimeout(() => {
    console.log('\n✅ Test complete!');
    kubectl.kill();
  }, 5000);
}

// Start the flow
setTimeout(() => {
  sendInitialize();
  
  setTimeout(() => {
    sendInitialized();
    
    setTimeout(() => {
      queryRepository();
    }, 1000);
  }, 1000);
}, 500);

// Handle errors
kubectl.on('error', (error) => {
  console.error('❌ Failed to start kubectl:', error);
  process.exit(1);
});

console.log('⏳ Waiting for MCP server to start...\n');
