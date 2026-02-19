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
  createdAt?: Date;
  updatedAt?: Date;
}

export interface DeploymentStatus {
  serverId: string;
  status: 'created' | 'deploying' | 'running' | 'stopped' | 'failed' | 'updating';
  podName?: string;
  namespace?: string;
  deployedAt?: Date;
  undeployedAt?: Date;
}
