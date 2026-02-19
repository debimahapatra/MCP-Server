import express, { Request, Response } from 'express';
import { spawn } from 'child_process';
import dotenv from 'dotenv';
import { execFile } from 'child_process';
import { promisify } from 'util';

dotenv.config();

const execFileAsync = promisify(execFile);

const router = express.Router();
const MCP_NAMESPACE = process.env.KUBERNETES_NAMESPACE || 'mcp-servers';

/**
 * Get MCP server pod name
 */
async function getMCPServerPod(serverName: string): Promise<string | null> {
  try {
    const labelSelector = `app=mcp-server-${serverName.toLowerCase().replace(/[^a-z0-9-]/g, '-')}`;
    
    // Use execFile with array arguments to avoid shell quoting issues
    const { stdout } = await execFileAsync('kubectl', [
      'get', 'pods',
      '-n', MCP_NAMESPACE,
      '-l', labelSelector,
      '-o', 'jsonpath={.items[0].metadata.name}'
    ], {
      encoding: 'utf8',
      timeout: 5000
    });
    
    const podName = stdout.trim();
    return podName || null;
  } catch (error: any) {
    console.error('Error getting pod name:', error.message || error);
    return null;
  }
}

/**
 * Proxy endpoint to interact with GitHub MCP server
 * GET /api/mcp/github/repos/:owner
 */
router.get('/github/repos/:owner', async (req: Request, res: Response) => {
  try {
    const owner = req.params.owner;
    const podName = await getMCPServerPod('github-mcp-server');
    
    if (!podName) {
      return res.status(404).json({ 
        error: 'GitHub MCP server pod not found',
        suggestion: 'Ensure the server is deployed and running'
      });
    }

    // For now, return a simple response indicating the server is available
    // Full MCP protocol implementation would require proper stdio handling
    res.json({
      success: true,
      message: 'GitHub MCP server is running',
      pod: podName,
      owner: owner,
      note: 'Full MCP protocol integration requires stdio stream handling. The server is ready to accept connections.',
      example: {
        method: 'Use kubectl exec to connect',
        command: `kubectl exec -it -n ${MCP_NAMESPACE} ${podName} -- sh`
      }
    });
  } catch (error: any) {
    console.error('MCP proxy error:', error);
    res.status(500).json({ error: error.message || 'Failed to connect to MCP server' });
  }
});

/**
 * Health check for MCP server
 * GET /api/mcp/github/health
 */
router.get('/github/health', async (req: Request, res: Response) => {
  try {
    const podName = await getMCPServerPod('github-mcp-server');
    
    if (!podName) {
      return res.status(404).json({ 
        status: 'not_found',
        message: 'GitHub MCP server pod not found'
      });
    }

    // Check if pod is running
    try {
      // Use execFile with array arguments to avoid shell quoting issues
      const { stdout } = await execFileAsync('kubectl', [
        'get', 'pod',
        '-n', MCP_NAMESPACE,
        podName,
        '-o', 'jsonpath={.status.phase}'
      ], {
        encoding: 'utf8',
        timeout: 5000
      });
      
      const phase = stdout.trim();
      
      res.json({
        status: 'ok',
        pod: podName,
        phase: phase || 'Unknown',
        namespace: MCP_NAMESPACE,
      });
    } catch (error: any) {
      console.error('Error checking pod status:', error.message || error);
      res.status(500).json({
        status: 'error',
        message: 'Failed to check pod status',
        error: error?.message || 'Unknown error',
        pod: podName,
      });
    }
  } catch (error: any) {
    res.status(500).json({ 
      status: 'error',
      error: error.message || 'Failed to check MCP server health' 
    });
  }
});

export default router;
