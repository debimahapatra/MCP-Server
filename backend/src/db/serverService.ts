import { query } from './connection';
import { ServerConfig, DeploymentStatus } from '../types/server';

/**
 * Server Database Service
 * Handles all database operations for servers
 */

export const serverService = {
  /**
   * Create a new server configuration
   */
  async create(server: Omit<ServerConfig, 'id' | 'createdAt' | 'updatedAt'>): Promise<ServerConfig> {
    const result = await query(
      `INSERT INTO servers (name, description, server_type, command, arguments, environment_variables)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, name, description, server_type, command, arguments, environment_variables, created_at, updated_at`,
      [
        server.name,
        server.description || null,
        server.serverType,
        server.command,
        JSON.stringify(server.arguments),
        JSON.stringify(server.environmentVariables),
      ]
    );

    const row = result.rows[0];
    return {
      id: row.id,
      name: row.name,
      description: row.description,
      serverType: row.server_type,
      command: row.command,
      arguments: row.arguments,
      environmentVariables: row.environment_variables,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  },

  /**
   * Get all servers
   */
  async findAll(): Promise<ServerConfig[]> {
    const result = await query(
      `SELECT id, name, description, server_type, command, arguments, environment_variables, created_at, updated_at
       FROM servers
       ORDER BY created_at DESC`
    );

    return result.rows.map((row) => ({
      id: row.id,
      name: row.name,
      description: row.description,
      serverType: row.server_type,
      command: row.command,
      arguments: row.arguments,
      environmentVariables: row.environment_variables,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    }));
  },

  /**
   * Get a server by ID
   */
  async findById(id: string): Promise<ServerConfig | null> {
    const result = await query(
      `SELECT id, name, description, server_type, command, arguments, environment_variables, created_at, updated_at
       FROM servers
       WHERE id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return null;
    }

    const row = result.rows[0];
    return {
      id: row.id,
      name: row.name,
      description: row.description,
      serverType: row.server_type,
      command: row.command,
      arguments: row.arguments,
      environmentVariables: row.environment_variables,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  },

  /**
   * Get a server by name
   */
  async findByName(name: string): Promise<ServerConfig | null> {
    const result = await query(
      `SELECT id, name, description, server_type, command, arguments, environment_variables, created_at, updated_at
       FROM servers
       WHERE name = $1`,
      [name]
    );

    if (result.rows.length === 0) {
      return null;
    }

    const row = result.rows[0];
    return {
      id: row.id,
      name: row.name,
      description: row.description,
      serverType: row.server_type,
      command: row.command,
      arguments: row.arguments,
      environmentVariables: row.environment_variables,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  },

  /**
   * Update a server configuration
   */
  async update(
    id: string,
    server: Partial<Omit<ServerConfig, 'id' | 'createdAt' | 'updatedAt'>>
  ): Promise<ServerConfig | null> {
    const updates: string[] = [];
    const values: any[] = [];
    let paramCount = 1;

    if (server.name !== undefined) {
      updates.push(`name = $${paramCount++}`);
      values.push(server.name);
    }
    if (server.description !== undefined) {
      updates.push(`description = $${paramCount++}`);
      values.push(server.description);
    }
    if (server.serverType !== undefined) {
      updates.push(`server_type = $${paramCount++}`);
      values.push(server.serverType);
    }
    if (server.command !== undefined) {
      updates.push(`command = $${paramCount++}`);
      values.push(server.command);
    }
    if (server.arguments !== undefined) {
      updates.push(`arguments = $${paramCount++}`);
      values.push(JSON.stringify(server.arguments));
    }
    if (server.environmentVariables !== undefined) {
      updates.push(`environment_variables = $${paramCount++}`);
      values.push(JSON.stringify(server.environmentVariables));
    }

    if (updates.length === 0) {
      return this.findById(id);
    }

    values.push(id);
    const result = await query(
      `UPDATE servers
       SET ${updates.join(', ')}
       WHERE id = $${paramCount}
       RETURNING id, name, description, server_type, command, arguments, environment_variables, created_at, updated_at`,
      values
    );

    if (result.rows.length === 0) {
      return null;
    }

    const row = result.rows[0];
    return {
      id: row.id,
      name: row.name,
      description: row.description,
      serverType: row.server_type,
      command: row.command,
      arguments: row.arguments,
      environmentVariables: row.environment_variables,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  },

  /**
   * Delete a server configuration
   */
  async delete(id: string): Promise<boolean> {
    const result = await query('DELETE FROM servers WHERE id = $1', [id]);
    return result.rowCount !== null && result.rowCount > 0;
  },
};
