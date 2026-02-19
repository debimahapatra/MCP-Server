import { Request, Response } from 'express';
import { serverService } from '../db/serverService';
import { deploymentService } from '../db/deploymentService';
import { ServerConfig } from '../types/server';
import { k8sClient } from '../services/kubernetes/k8sClient';
import {
  generateDeployment,
  generateConfigMap,
  generateSecret,
  getResourceNames,
} from '../services/kubernetes/manifestGenerator';

/** Get :id from params as string (Express types can be string | string[]) */
function getId(req: Request): string {
  const id = req.params.id;
  return Array.isArray(id) ? id[0] : id;
}

/**
 * Create a new server configuration
 * POST /api/servers
 */
export const createServer = async (req: Request, res: Response) => {
  try {
    const body = req.body as Omit<ServerConfig, 'id' | 'createdAt' | 'updatedAt'>;
    if (!body.name || !body.serverType || !body.command) {
      return res.status(400).json({
        error: 'Missing required fields: name, serverType, command',
      });
    }
    const server = await serverService.create({
      name: body.name,
      description: body.description,
      serverType: body.serverType,
      command: body.command,
      arguments: Array.isArray(body.arguments) ? body.arguments : [],
      environmentVariables: Array.isArray(body.environmentVariables) ? body.environmentVariables : [],
    });
    res.status(201).json(server);
  } catch (error: any) {
    if (error.code === '23505') {
      return res.status(409).json({ error: 'Server with this name already exists' });
    }
    console.error('createServer error:', error);
    res.status(500).json({ error: error.message || 'Failed to create server' });
  }
};

/**
 * List all servers
 * GET /api/servers
 */
export const listServers = async (_req: Request, res: Response) => {
  try {
    const servers = await serverService.findAll();
    res.json(servers);
  } catch (error: any) {
    console.error('listServers error:', error);
    res.status(500).json({ error: error.message || 'Failed to list servers' });
  }
};

/**
 * Get a server by ID
 * GET /api/servers/:id
 */
export const getServer = async (req: Request, res: Response) => {
  try {
    const id = getId(req);
    const server = await serverService.findById(id);
    if (!server) {
      return res.status(404).json({ error: 'Server not found' });
    }
    res.json(server);
  } catch (error: any) {
    console.error('getServer error:', error);
    res.status(500).json({ error: error.message || 'Failed to get server' });
  }
};

/**
 * Update a server configuration
 * PUT /api/servers/:id
 */
export const updateServer = async (req: Request, res: Response) => {
  try {
    const id = getId(req);
    const body = req.body as Partial<ServerConfig>;
    const server = await serverService.update(id, {
      ...(body.name !== undefined && { name: body.name }),
      ...(body.description !== undefined && { description: body.description }),
      ...(body.serverType !== undefined && { serverType: body.serverType }),
      ...(body.command !== undefined && { command: body.command }),
      ...(body.arguments !== undefined && { arguments: body.arguments }),
      ...(body.environmentVariables !== undefined && { environmentVariables: body.environmentVariables }),
    });
    if (!server) {
      return res.status(404).json({ error: 'Server not found' });
    }
    res.json(server);
  } catch (error: any) {
    if (error.code === '23505') {
      return res.status(409).json({ error: 'Server with this name already exists' });
    }
    console.error('updateServer error:', error);
    res.status(500).json({ error: error.message || 'Failed to update server' });
  }
};

/**
 * Delete a server configuration
 * DELETE /api/servers/:id
 */
export const deleteServer = async (req: Request, res: Response) => {
  try {
    const id = getId(req);
    
    // First, get the server to check if it's deployed
    const server = await serverService.findById(id);
    if (!server) {
      return res.status(404).json({ error: 'Server not found' });
    }

    // If server is deployed, undeploy it first (clean up Kubernetes resources)
    const existingDeployment = await deploymentService.findByServerId(id);
    if (existingDeployment && existingDeployment.status !== 'stopped' && existingDeployment.status !== 'failed') {
      try {
        const resourceNames = getResourceNames(server.name);
        
        // Delete Kubernetes resources
        await k8sClient.deleteDeployment(resourceNames.deployment);
        await k8sClient.deleteConfigMap(resourceNames.configMap);
        await k8sClient.deleteSecret(resourceNames.secret);
        
        console.log(`Undeployed Kubernetes resources for server "${server.name}" before deletion`);
      } catch (undeployError: any) {
        // Log error but continue with deletion - don't fail if undeploy fails
        console.warn(`Failed to undeploy Kubernetes resources for server "${server.name}":`, undeployError.message);
      }
    }

    // Delete from database (deployment record will be deleted via CASCADE)
    const deleted = await serverService.delete(id);
    if (!deleted) {
      return res.status(404).json({ error: 'Server not found' });
    }
    
    res.status(204).send();
  } catch (error: any) {
    console.error('deleteServer error:', error);
    res.status(500).json({ error: error.message || 'Failed to delete server' });
  }
};

/**
 * Deploy server to Kubernetes
 * POST /api/servers/:id/deploy
 */
export const deployServer = async (req: Request, res: Response) => {
  try {
    const id = getId(req);
    const server = await serverService.findById(id);
    if (!server) {
      return res.status(404).json({ error: 'Server not found' });
    }

    if (!server.id) {
      return res.status(400).json({ error: 'Server ID is missing' });
    }

    // Generate Kubernetes manifests
    const deployment = generateDeployment(server);
    const configMap = generateConfigMap(server);
    const secret = generateSecret(server);

    // Debug: Log generated manifests
    console.log('Generated ConfigMap:', JSON.stringify(configMap.metadata, null, 2));
    console.log('Generated Secret:', JSON.stringify(secret.metadata, null, 2));
    console.log('Secret data keys:', secret.data ? Object.keys(secret.data) : 'none');

    // Apply manifests to Kubernetes
    // Only apply ConfigMap if it has data (non-empty)
    if (configMap.data && Object.keys(configMap.data).length > 0) {
      await k8sClient.applyConfigMap(configMap);
    }
    // Only apply Secret if it has data (non-empty)
    if (secret.data && Object.keys(secret.data).length > 0) {
      console.log('Applying secret with name:', secret.metadata?.name);
      await k8sClient.applySecret(secret);
    }
    await k8sClient.applyDeployment(deployment);

    // Get pod status to determine actual status
    const podStatus = await k8sClient.getPodStatus(deployment.metadata!.name!);

    // Create or update deployment record
    const existingDeployment = await deploymentService.findByServerId(id);
    if (existingDeployment) {
      await deploymentService.updateStatus(id, podStatus.status as any, podStatus.podName);
    } else {
      await deploymentService.create({
        serverId: id,
        status: podStatus.status as any,
        namespace: k8sClient.getNamespace(),
        podName: podStatus.podName,
      });
    }

    res.json({
      message: 'Deployment started',
      serverId: id,
      status: podStatus.status,
      podName: podStatus.podName,
    });
  } catch (error: any) {
    console.error('deployServer error:', error);
    res.status(500).json({
      error: error.message || 'Failed to deploy server',
      details: error.body?.message || error.response?.body?.message,
    });
  }
};

/**
 * Undeploy server from Kubernetes
 * POST /api/servers/:id/undeploy
 */
export const undeployServer = async (req: Request, res: Response) => {
  try {
    const id = getId(req);
    const server = await serverService.findById(id);
    if (!server) {
      return res.status(404).json({ error: 'Server not found' });
    }

    // Get resource names
    const resourceNames = getResourceNames(server.name);

    // Delete Kubernetes resources
    await k8sClient.deleteDeployment(resourceNames.deployment);
    await k8sClient.deleteConfigMap(resourceNames.configMap);
    await k8sClient.deleteSecret(resourceNames.secret);

    // Update deployment record
    await deploymentService.updateStatus(id, 'stopped');

    res.json({ message: 'Server undeployed', serverId: id });
  } catch (error: any) {
    console.error('undeployServer error:', error);
    res.status(500).json({
      error: error.message || 'Failed to undeploy server',
      details: error.body?.message || error.response?.body?.message,
    });
  }
};

/**
 * Get deployment status from Kubernetes
 * GET /api/servers/:id/status
 */
export const getServerStatus = async (req: Request, res: Response) => {
  const id = getId(req);
  try {
    const server = await serverService.findById(id);
    if (!server) {
      return res.status(404).json({ error: 'Server not found' });
    }

    const resourceNames = getResourceNames(server.name);
    
    // Get real status from Kubernetes
    const podStatus = await k8sClient.getPodStatus(resourceNames.deployment);

    // Update database with latest status
    const existingDeployment = await deploymentService.findByServerId(id);
    if (existingDeployment) {
      await deploymentService.updateStatus(id, podStatus.status as any, podStatus.podName);
    }

    res.json({
      serverId: id,
      status: podStatus.status,
      podName: podStatus.podName,
      namespace: k8sClient.getNamespace(),
      ready: podStatus.ready,
    });
  } catch (error: any) {
    console.error('getServerStatus error:', error);
    // Fallback to database status if K8s query fails
    const deployment = await deploymentService.findByServerId(id);
    res.json({
      serverId: id,
      status: deployment?.status ?? 'unknown',
      podName: deployment?.podName,
      namespace: deployment?.namespace,
      ready: false,
      error: 'Could not fetch from Kubernetes',
    });
  }
};

/**
 * Get server logs from Kubernetes Pod
 * GET /api/servers/:id/logs
 */
export const getServerLogs = async (req: Request, res: Response) => {
  try {
    const id = getId(req);
    const server = await serverService.findById(id);
    if (!server) {
      return res.status(404).json({ error: 'Server not found' });
    }

    const resourceNames = getResourceNames(server.name);
    const tailLines = parseInt(req.query.tailLines as string) || 100;

    // Get logs from Kubernetes Pod
    const logs = await k8sClient.getPodLogs(resourceNames.deployment, tailLines);

    res.json({ logs });
  } catch (error: any) {
    console.error('getServerLogs error:', error);
    res.status(500).json({
      error: error.message || 'Failed to get logs',
      logs: `Error: ${error.message || 'Unknown error'}`,
    });
  }
};
