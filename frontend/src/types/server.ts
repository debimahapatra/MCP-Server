export type ServerType = 'stdio' | 'sse' | 'websocket' | 'http';

export interface EnvironmentVariable {
  key: string;
  value: string;
  isSecret?: boolean;
}

export interface ServerConfig {
  id?: string;
  name: string;
  description?: string;
  serverType: ServerType;
  command: string;
  arguments: string[];
  environmentVariables: EnvironmentVariable[];
  createdAt?: string;
  updatedAt?: string;
}

export interface DeploymentStatus {
  serverId: string;
  status: 'created' | 'deploying' | 'running' | 'stopped' | 'failed' | 'updating';
  podName?: string;
  namespace?: string;
  deployedAt?: string;
  undeployedAt?: string;
}
