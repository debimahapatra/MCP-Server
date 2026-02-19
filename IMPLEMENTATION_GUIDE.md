# MCP Server Manager - Quick Implementation Guide

## Key Code Structures

### 1. Frontend Form Component Structure

```typescript
// types.ts
interface ServerConfig {
  name: string;
  description?: string;
  serverType: 'stdio' | 'sse' | 'websocket' | 'http';
  command: string;
  arguments: string[];
  environmentVariables: { key: string; value: string; isSecret?: boolean }[];
}

// ServerForm.tsx
const ServerForm = () => {
  const [config, setConfig] = useState<ServerConfig>({
    name: '',
    description: '',
    serverType: 'stdio',
    command: '',
    arguments: [],
    environmentVariables: []
  });

  const handleSubmit = async () => {
    await api.createServer(config);
  };

  // Form JSX with all fields
};
```

### 2. Backend API Structure

```typescript
// routes/servers.ts
router.post('/servers', createServer);
router.get('/servers', listServers);
router.get('/servers/:id', getServer);
router.put('/servers/:id', updateServer);
router.delete('/servers/:id', deleteServer);
router.post('/servers/:id/deploy', deployServer);
router.post('/servers/:id/undeploy', undeployServer);
router.get('/servers/:id/status', getServerStatus);
router.get('/servers/:id/logs', getServerLogs);

// controllers/serverController.ts
export const createServer = async (req, res) => {
  const server = await ServerModel.create(req.body);
  res.json(server);
};

export const deployServer = async (req, res) => {
  const server = await ServerModel.findById(req.params.id);
  const manifest = generateK8sManifest(server);
  await k8sClient.applyManifest(manifest);
  await DeploymentModel.create({ serverId: server.id, status: 'deploying' });
  res.json({ message: 'Deployment started' });
};
```

### 3. Kubernetes Manifest Generator

```typescript
// services/kubernetes/manifestGenerator.ts
export function generateDeployment(server: ServerConfig) {
  return {
    apiVersion: 'apps/v1',
    kind: 'Deployment',
    metadata: {
      name: `mcp-server-${server.name}`,
      namespace: 'mcp-servers',
      labels: {
        app: `mcp-server-${server.name}`,
        managedBy: 'mcp-server-manager'
      }
    },
    spec: {
      replicas: 1,
      selector: {
        matchLabels: {
          app: `mcp-server-${server.name}`
        }
      },
      template: {
        metadata: {
          labels: {
            app: `mcp-server-${server.name}`
          }
        },
        spec: {
          containers: [{
            name: 'mcp-server',
            image: process.env.MCP_BASE_IMAGE || 'mcp-server-base:latest',
            command: [server.command],
            args: server.arguments,
            env: server.environmentVariables
              .filter(env => !env.isSecret)
              .map(env => ({ name: env.key, value: env.value })),
            envFrom: [
              {
                configMapRef: {
                  name: `mcp-server-${server.name}-config`
                }
              },
              {
                secretRef: {
                  name: `mcp-server-${server.name}-secrets`
                }
              }
            ],
            resources: {
              requests: {
                memory: '128Mi',
                cpu: '100m'
              },
              limits: {
                memory: '512Mi',
                cpu: '500m'
              }
            },
            livenessProbe: {
              exec: {
                command: ['/bin/sh', '-c', 'ps aux | grep -v grep | grep mcp']
              },
              initialDelaySeconds: 30,
              periodSeconds: 10
            },
            readinessProbe: {
              exec: {
                command: ['/bin/sh', '-c', 'test -f /tmp/mcp-ready']
              },
              initialDelaySeconds: 5,
              periodSeconds: 5
            }
          }]
        }
      }
    }
  };
}

export function generateConfigMap(server: ServerConfig) {
  const envVars = server.environmentVariables
    .filter(env => !env.isSecret)
    .reduce((acc, env) => {
      acc[env.key] = env.value;
      return acc;
    }, {});

  return {
    apiVersion: 'v1',
    kind: 'ConfigMap',
    metadata: {
      name: `mcp-server-${server.name}-config`,
      namespace: 'mcp-servers'
    },
    data: envVars
  };
}

export function generateSecret(server: ServerConfig) {
  const secrets = server.environmentVariables
    .filter(env => env.isSecret)
    .reduce((acc, env) => {
      acc[env.key] = Buffer.from(env.value).toString('base64');
      return acc;
    }, {});

  return {
    apiVersion: 'v1',
    kind: 'Secret',
    metadata: {
      name: `mcp-server-${server.name}-secrets`,
      namespace: 'mcp-servers'
    },
    type: 'Opaque',
    data: secrets
  };
}
```

### 4. Kubernetes Client Service

```typescript
// services/kubernetes/k8sClient.ts
import * as k8s from '@kubernetes/client-node';

export class KubernetesClient {
  private k8sApi: k8s.AppsV1Api;
  private coreApi: k8s.CoreV1Api;

  constructor() {
    const kc = new k8s.KubeConfig();
    kc.loadFromDefault();
    this.k8sApi = kc.makeApiClient(k8s.AppsV1Api);
    this.coreApi = kc.makeApiClient(k8s.CoreV1Api);
  }

  async applyDeployment(manifest: any) {
    try {
      await this.k8sApi.createNamespacedDeployment('mcp-servers', manifest);
    } catch (error) {
      if (error.body?.code === 409) {
        // Update if exists
        await this.k8sApi.replaceNamespacedDeployment(
          manifest.metadata.name,
          'mcp-servers',
          manifest
        );
      } else {
        throw error;
      }
    }
  }

  async applyConfigMap(manifest: any) {
    try {
      await this.coreApi.createNamespacedConfigMap('mcp-servers', manifest);
    } catch (error) {
      if (error.body?.code === 409) {
        await this.coreApi.replaceNamespacedConfigMap(
          manifest.metadata.name,
          'mcp-servers',
          manifest
        );
      } else {
        throw error;
      }
    }
  }

  async deleteDeployment(name: string) {
    await this.k8sApi.deleteNamespacedDeployment(name, 'mcp-servers');
  }

  async getPodStatus(name: string) {
    const pods = await this.coreApi.listNamespacedPod(
      'mcp-servers',
      undefined,
      undefined,
      undefined,
      undefined,
      `app=mcp-server-${name}`
    );
    return pods.body.items[0]?.status;
  }

  async getPodLogs(name: string, tailLines: number = 100) {
    const pods = await this.coreApi.listNamespacedPod(
      'mcp-servers',
      undefined,
      undefined,
      undefined,
      undefined,
      `app=mcp-server-${name}`
    );
    const podName = pods.body.items[0]?.metadata?.name;
    if (!podName) return '';

    const logs = await this.coreApi.readNamespacedPodLog(
      podName,
      'mcp-servers',
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      tailLines
    );
    return logs.body;
  }
}
```

### 5. Environment Variables Form Component

```typescript
// EnvironmentVariablesForm.tsx
const EnvironmentVariablesForm = ({ 
  envVars, 
  onChange 
}: { 
  envVars: { key: string; value: string; isSecret?: boolean }[];
  onChange: (vars: typeof envVars) => void;
}) => {
  const addEnvVar = () => {
    onChange([...envVars, { key: '', value: '', isSecret: false }]);
  };

  const removeEnvVar = (index: number) => {
    onChange(envVars.filter((_, i) => i !== index));
  };

  const updateEnvVar = (index: number, field: string, value: string | boolean) => {
    const updated = [...envVars];
    updated[index] = { ...updated[index], [field]: value };
    onChange(updated);
  };

  return (
    <div>
      <h3>Environment Variables</h3>
      {envVars.map((env, index) => (
        <div key={index} className="env-var-row">
          <input
            type="text"
            placeholder="Key"
            value={env.key}
            onChange={(e) => updateEnvVar(index, 'key', e.target.value)}
          />
          <input
            type={env.isSecret ? 'password' : 'text'}
            placeholder="Value"
            value={env.value}
            onChange={(e) => updateEnvVar(index, 'value', e.target.value)}
          />
          <label>
            <input
              type="checkbox"
              checked={env.isSecret || false}
              onChange={(e) => updateEnvVar(index, 'isSecret', e.target.checked)}
            />
            Secret
          </label>
          <button onClick={() => removeEnvVar(index)}>Remove</button>
        </div>
      ))}
      <button onClick={addEnvVar}>Add Environment Variable</button>
    </div>
  );
};
```

### 6. AWS ECR Integration

```typescript
// services/docker/ecrService.ts
import { ECRClient, GetAuthorizationTokenCommand } from '@aws-sdk/client-ecr';

export class ECRService {
  private ecrClient: ECRClient;
  private registry: string;

  constructor() {
    this.ecrClient = new ECRClient({ region: process.env.AWS_REGION });
    this.registry = process.env.ECR_REGISTRY || '';
  }

  async getAuthToken() {
    const command = new GetAuthorizationTokenCommand({});
    const response = await this.ecrClient.send(command);
    return response.authorizationData?.[0]?.authorizationToken;
  }

  async buildAndPushImage(serverConfig: ServerConfig) {
    // Build Docker image
    // Tag with ECR registry
    // Push to ECR
    // Return image URI
  }
}
```

### 7. Database Models

```typescript
// models/Server.ts
import { DataTypes, Model } from 'sequelize';

export class Server extends Model {
  public id!: string;
  public name!: string;
  public description?: string;
  public serverType!: string;
  public command!: string;
  public arguments!: string[];
  public environmentVariables!: Record<string, string>;
}

Server.init({
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  serverType: {
    type: DataTypes.STRING,
    allowNull: false
  },
  command: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  arguments: {
    type: DataTypes.JSONB,
    defaultValue: []
  },
  environmentVariables: {
    type: DataTypes.JSONB,
    defaultValue: {}
  }
}, {
  sequelize: db,
  tableName: 'servers'
});
```

## Quick Start Commands

### Setup Development Environment

```bash
# Frontend
cd frontend
npm install
npm run dev

# Backend
cd backend
npm install
npm run dev

# Database (using Docker)
docker run -d -p 5432:5432 -e POSTGRES_PASSWORD=password postgres:15

# Local Kubernetes (minikube)
minikube start
kubectl create namespace mcp-servers
```

### AWS Setup Commands

```bash
# Configure AWS CLI
aws configure

# Create EKS Cluster
eksctl create cluster --name mcp-cluster --region us-east-1

# Create ECR Repository
aws ecr create-repository --repository-name mcp-server-base

# Get ECR Login Token
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin <account-id>.dkr.ecr.us-east-1.amazonaws.com
```

## Environment Variables

### Backend (.env)
```
DATABASE_URL=postgresql://user:password@localhost:5432/mcpmanager
KUBECONFIG_PATH=~/.kube/config
AWS_REGION=us-east-1
ECR_REGISTRY=<account-id>.dkr.ecr.us-east-1.amazonaws.com
MCP_BASE_IMAGE=mcp-server-base:latest
JWT_SECRET=your-secret-key
```

### Frontend (.env)
```
VITE_API_URL=http://localhost:3000/api
```
