import * as k8s from '@kubernetes/client-node';
import { ServerConfig } from '../../types/server';

const BASE_IMAGE = process.env.MCP_BASE_IMAGE || 'node:20-alpine';
const DEFAULT_NAMESPACE = process.env.KUBERNETES_NAMESPACE || 'mcp-servers';

/**
 * Generate Kubernetes Deployment manifest
 */
export function generateDeployment(server: ServerConfig): k8s.V1Deployment {
  const name = `mcp-server-${server.name.toLowerCase().replace(/[^a-z0-9-]/g, '-')}`;
  
  return {
    apiVersion: 'apps/v1',
    kind: 'Deployment',
    metadata: {
      name,
      namespace: DEFAULT_NAMESPACE,
      labels: {
        app: name,
        'mcp-server-name': server.name,
        'managed-by': 'mcp-server-manager',
      },
    },
    spec: {
      replicas: 1,
      selector: {
        matchLabels: {
          app: name,
        },
      },
      template: {
        metadata: {
          labels: {
            app: name,
            'mcp-server-name': server.name,
          },
        },
        spec: {
          containers: [
            {
              name: 'mcp-server',
              image: BASE_IMAGE,
              stdin: true, // Keep stdin open for stdio-based servers
              tty: false, // Don't allocate TTY unless needed
              command: server.command ? [server.command] : undefined,
              args: server.arguments && server.arguments.length > 0 
                ? server.arguments.filter(arg => arg.trim() !== '')
                : undefined,
              env: server.environmentVariables
                .filter(env => !env.isSecret && env.key.trim() !== '')
                .map(env => ({
                  name: env.key,
                  value: env.value,
                })),
              envFrom: (() => {
                const envFrom: any[] = [];
                const hasNonSecretVars = server.environmentVariables.some(
                  env => !env.isSecret && env.key.trim() !== ''
                );
                const hasSecretVars = server.environmentVariables.some(
                  env => env.isSecret && env.key.trim() !== ''
                );
                
                if (hasNonSecretVars) {
                  envFrom.push({
                    configMapRef: {
                      name: `${name}-config`,
                    },
                  });
                }
                if (hasSecretVars) {
                  envFrom.push({
                    secretRef: {
                      name: `${name}-secrets`,
                    },
                  });
                }
                return envFrom.length > 0 ? envFrom : undefined;
              })(),
              resources: {
                requests: {
                  memory: '128Mi',
                  cpu: '100m',
                },
                limits: {
                  memory: '512Mi',
                  cpu: '500m',
                },
              },
              // Health checks - disabled for stdio servers as they may exit when stdin closes
              // For stdio-based MCP servers, we rely on the process staying alive
              // If the server type is stdio, we'll use a simpler check or disable probes
              ...(server.serverType !== 'stdio' ? {
                livenessProbe: {
                  exec: {
                    command: ['sh', '-c', 'ps aux | grep -v grep | grep -E "(node|npx|python)" || exit 1'],
                  },
                  initialDelaySeconds: 30,
                  periodSeconds: 10,
                  timeoutSeconds: 5,
                  failureThreshold: 3,
                },
                readinessProbe: {
                  exec: {
                    command: ['sh', '-c', 'ps aux | grep -v grep | grep -E "(node|npx|python)" || exit 1'],
                  },
                  initialDelaySeconds: 5,
                  periodSeconds: 5,
                  timeoutSeconds: 3,
                  failureThreshold: 3,
                },
              } : {}),
            },
          ],
          restartPolicy: 'Always',
        },
      },
    },
  };
}

/**
 * Generate ConfigMap for non-secret environment variables
 */
export function generateConfigMap(server: ServerConfig): k8s.V1ConfigMap {
  const name = `mcp-server-${server.name.toLowerCase().replace(/[^a-z0-9-]/g, '-')}`;
  
  const envVars: Record<string, string> = {};
  server.environmentVariables
    .filter(env => !env.isSecret && env.key.trim() !== '')
    .forEach(env => {
      envVars[env.key] = env.value;
    });

  return {
    apiVersion: 'v1',
    kind: 'ConfigMap',
    metadata: {
      name: `${name}-config`,
      namespace: DEFAULT_NAMESPACE,
      labels: {
        app: name,
        'managed-by': 'mcp-server-manager',
      },
    },
    data: envVars,
  };
}

/**
 * Generate Secret for secret environment variables
 */
export function generateSecret(server: ServerConfig): k8s.V1Secret {
  const name = `mcp-server-${server.name.toLowerCase().replace(/[^a-z0-9-]/g, '-')}`;
  
  const secrets: Record<string, string> = {};
  server.environmentVariables
    .filter(env => env.isSecret && env.key.trim() !== '')
    .forEach(env => {
      // Kubernetes secrets expect base64 encoded values
      secrets[env.key] = Buffer.from(env.value).toString('base64');
    });

  return {
    apiVersion: 'v1',
    kind: 'Secret',
    metadata: {
      name: `${name}-secrets`,
      namespace: DEFAULT_NAMESPACE,
      labels: {
        app: name,
        'managed-by': 'mcp-server-manager',
      },
    },
    type: 'Opaque',
    data: secrets,
  };
}

/**
 * Get resource names for a server
 */
export function getResourceNames(serverName: string): {
  deployment: string;
  configMap: string;
  secret: string;
} {
  const baseName = `mcp-server-${serverName.toLowerCase().replace(/[^a-z0-9-]/g, '-')}`;
  return {
    deployment: baseName,
    configMap: `${baseName}-config`,
    secret: `${baseName}-secrets`,
  };
}
