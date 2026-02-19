import { query } from './connection';
import { DeploymentStatus } from '../types/server';

/**
 * Deployment Database Service
 * Handles all database operations for deployments
 */

export const deploymentService = {
  /**
   * Create a new deployment record
   */
  async create(deployment: Omit<DeploymentStatus, 'deployedAt' | 'undeployedAt'>): Promise<DeploymentStatus> {
    const result = await query(
      `INSERT INTO deployments (server_id, kubernetes_namespace, pod_name, status)
       VALUES ($1, $2, $3, $4)
       RETURNING id, server_id, kubernetes_namespace, pod_name, status, deployed_at, undeployed_at`,
      [
        deployment.serverId,
        deployment.namespace || 'mcp-servers',
        deployment.podName || null,
        deployment.status,
      ]
    );

    const row = result.rows[0];
    return {
      serverId: row.server_id,
      status: row.status,
      podName: row.pod_name,
      namespace: row.kubernetes_namespace,
      deployedAt: row.deployed_at,
      undeployedAt: row.undeployed_at,
    };
  },

  /**
   * Get deployment status for a server
   */
  async findByServerId(serverId: string): Promise<DeploymentStatus | null> {
    const result = await query(
      `SELECT server_id, kubernetes_namespace, pod_name, status, deployed_at, undeployed_at
       FROM deployments
       WHERE server_id = $1
       ORDER BY created_at DESC
       LIMIT 1`,
      [serverId]
    );

    if (result.rows.length === 0) {
      return null;
    }

    const row = result.rows[0];
    return {
      serverId: row.server_id,
      status: row.status,
      podName: row.pod_name,
      namespace: row.kubernetes_namespace,
      deployedAt: row.deployed_at,
      undeployedAt: row.undeployed_at,
    };
  },

  /**
   * Update deployment status
   */
  async updateStatus(
    serverId: string,
    status: DeploymentStatus['status'],
    podName?: string
  ): Promise<DeploymentStatus | null> {
    const updates: string[] = [`status = $1`];
    const values: any[] = [status];
    let paramCount = 2;

    if (podName !== undefined) {
      updates.push(`pod_name = $${paramCount++}`);
      values.push(podName);
    }

    if (status === 'running' && !podName) {
      updates.push(`deployed_at = CURRENT_TIMESTAMP`);
    }

    if (status === 'stopped') {
      updates.push(`undeployed_at = CURRENT_TIMESTAMP`);
    }

    values.push(serverId);

    const result = await query(
      `UPDATE deployments
       SET ${updates.join(', ')}, updated_at = CURRENT_TIMESTAMP
       WHERE server_id = $${paramCount}
       RETURNING server_id, kubernetes_namespace, pod_name, status, deployed_at, undeployed_at`,
      values
    );

    if (result.rows.length === 0) {
      return null;
    }

    const row = result.rows[0];
    return {
      serverId: row.server_id,
      status: row.status,
      podName: row.pod_name,
      namespace: row.kubernetes_namespace,
      deployedAt: row.deployed_at,
      undeployedAt: row.undeployed_at,
    };
  },

  /**
   * Delete deployment record
   */
  async delete(serverId: string): Promise<boolean> {
    const result = await query('DELETE FROM deployments WHERE server_id = $1', [serverId]);
    return result.rowCount !== null && result.rowCount > 0;
  },
};
