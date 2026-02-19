const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

export interface ServerConfig {
  id?: string;
  name: string;
  description?: string;
  serverType: 'stdio' | 'sse' | 'websocket' | 'http';
  command: string;
  arguments: string[];
  environmentVariables: { key: string; value: string; isSecret?: boolean }[];
}

class ApiService {
  private async request<T>(endpoint: string, options?: RequestInit): Promise<T> {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
    });

    if (!response.ok) {
      throw new Error(`API Error: ${response.statusText}`);
    }

    return response.json();
  }

  // Server Management
  async getServers(): Promise<ServerConfig[]> {
    return this.request<ServerConfig[]>('/servers');
  }

  async getServer(id: string): Promise<ServerConfig> {
    return this.request<ServerConfig>(`/servers/${id}`);
  }

  async createServer(server: ServerConfig): Promise<ServerConfig> {
    return this.request<ServerConfig>('/servers', {
      method: 'POST',
      body: JSON.stringify(server),
    });
  }

  async updateServer(id: string, server: ServerConfig): Promise<ServerConfig> {
    return this.request<ServerConfig>(`/servers/${id}`, {
      method: 'PUT',
      body: JSON.stringify(server),
    });
  }

  async deleteServer(id: string): Promise<void> {
    return this.request<void>(`/servers/${id}`, {
      method: 'DELETE',
    });
  }

  // Deployment Management
  async deployServer(id: string): Promise<{ message: string }> {
    return this.request<{ message: string }>(`/servers/${id}/deploy`, {
      method: 'POST',
    });
  }

  async undeployServer(id: string): Promise<{ message: string }> {
    return this.request<{ message: string }>(`/servers/${id}/undeploy`, {
      method: 'POST',
    });
  }

  async getServerStatus(id: string): Promise<{ status: string }> {
    return this.request<{ status: string }>(`/servers/${id}/status`);
  }

  async getServerLogs(id: string): Promise<{ logs: string }> {
    return this.request<{ logs: string }>(`/servers/${id}/logs`);
  }
}

export const apiService = new ApiService();
