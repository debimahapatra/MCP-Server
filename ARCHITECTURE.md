# MCP Server Manager - Architecture Overview

## System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         User Browser                            │
│                    (React Frontend UI)                          │
└────────────────────────────┬────────────────────────────────────┘
                             │ HTTPS
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                    API Gateway / Load Balancer                  │
│                         (AWS ALB)                               │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Backend API Server                           │
│              (Node.js/Express or Python/FastAPI)                │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  Routes: /api/servers, /api/deploy, /api/logs           │  │
│  └──────────────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  Services:                                               │  │
│  │  - Kubernetes Client                                     │  │
│  │  - Docker/ECR Service                                    │  │
│  │  - Database Service                                      │  │
│  └──────────────────────────────────────────────────────────┘  │
└────────────┬───────────────────────────────┬────────────────────┘
             │                               │
             │                               │
    ┌────────▼────────┐            ┌────────▼────────┐
    │   PostgreSQL     │            │  Kubernetes     │
    │   (AWS RDS)      │            │  (AWS EKS)      │
    │                  │            │                 │
    │  - Server Configs│            │  ┌───────────┐  │
    │  - Deployments   │            │  │   Pods    │  │
    │  - Status        │            │  │  (MCP     │  │
    └──────────────────┘            │  │  Servers) │  │
                                    │  └───────────┘  │
                                    │  ┌───────────┐  │
                                    │  │ ConfigMaps│  │
                                    │  └───────────┘  │
                                    │  ┌───────────┐  │
                                    │  │  Secrets  │  │
                                    │  └───────────┘  │
                                    └─────────────────┘
                                             │
                                             │
                                    ┌────────▼────────┐
                                    │   AWS ECR       │
                                    │  (Container     │
                                    │   Registry)     │
                                    └─────────────────┘
```

## Component Interaction Flow

### 1. Create Server Configuration
```
User → Frontend Form → Backend API → Database
                                    ↓
                              Return Server ID
```

### 2. Deploy Server
```
User → Frontend (Deploy Button) → Backend API
                                    ↓
                            Generate K8s Manifests
                                    ↓
                            Apply to Kubernetes
                                    ↓
                            Create Pod with ConfigMap/Secret
                                    ↓
                            Monitor Pod Status
                                    ↓
                            Update Database
                                    ↓
                            Return Status to Frontend
```

### 3. View Logs
```
User → Frontend (View Logs) → Backend API
                                ↓
                        Query Kubernetes API
                                ↓
                        Fetch Pod Logs
                                ↓
                        Return to Frontend
```

## Data Flow

### Server Configuration Object
```json
{
  "id": "uuid",
  "name": "my-mcp-server",
  "description": "Server description",
  "serverType": "stdio",
  "command": "node",
  "arguments": ["server.js", "--port", "3000"],
  "environmentVariables": [
    {
      "key": "API_KEY",
      "value": "secret-value",
      "isSecret": true
    },
    {
      "key": "LOG_LEVEL",
      "value": "info",
      "isSecret": false
    }
  ],
  "createdAt": "2026-02-16T...",
  "updatedAt": "2026-02-16T..."
}
```

### Kubernetes Deployment Flow
```
1. Backend receives deployment request
2. Generate Deployment manifest
3. Generate ConfigMap (non-secret env vars)
4. Generate Secret (secret env vars)
5. Apply ConfigMap to K8s
6. Apply Secret to K8s
7. Apply Deployment to K8s
8. K8s creates Pod
9. Pod pulls image from ECR
10. Pod starts container with command/args
11. Backend polls Pod status
12. Update database with status
```

## Security Layers

```
┌─────────────────────────────────────────┐
│  Frontend: Input Validation            │
└─────────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────┐
│  API: Authentication (JWT)              │
│       Authorization (RBAC)              │
│       Input Sanitization                 │
└─────────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────┐
│  Database: Parameterized Queries        │
│            Connection Encryption         │
└─────────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────┐
│  Kubernetes: RBAC Policies              │
│              Network Policies           │
│              Secrets Management         │
└─────────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────┐
│  AWS: IAM Roles                         │
│       Security Groups                   │
│       VPC Isolation                     │
└─────────────────────────────────────────┘
```

## Network Architecture

```
Internet
   │
   ▼
┌─────────────────────────────────────────┐
│  AWS VPC                                │
│  ┌───────────────────────────────────┐ │
│  │ Public Subnet                     │ │
│  │  - ALB (Application Load Balancer)│ │
│  │  - NAT Gateway                    │ │
│  └───────────────────────────────────┘ │
│  ┌───────────────────────────────────┐ │
│  │ Private Subnet                    │ │
│  │  - EKS Cluster                    │ │
│  │  - RDS (PostgreSQL)               │ │
│  │  - Backend API Pods               │ │
│  └───────────────────────────────────┘ │
│  ┌───────────────────────────────────┐ │
│  │ EKS Node Group                    │ │
│  │  - MCP Server Pods                │ │
│  └───────────────────────────────────┘ │
└─────────────────────────────────────────┘
```

## Deployment States

```
┌──────────┐
│  Created │
└────┬─────┘
     │
     ▼
┌──────────┐
│ Deploying│
└────┬─────┘
     │
     ├─────────► ┌──────────┐
     │           │  Failed  │
     │           └──────────┘
     │
     ▼
┌──────────┐
│ Running  │
└────┬─────┘
     │
     ├─────────► ┌──────────┐
     │           │ Stopping │
     │           └────┬──────┘
     │                │
     │                ▼
     │           ┌──────────┐
     │           │ Stopped  │
     │           └──────────┘
     │
     ▼
┌──────────┐
│ Updating │
└────┬─────┘
     │
     └─────────► ┌──────────┐
                  │ Running  │
                  └──────────┘
```

## Technology Stack Summary

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Frontend | React + TypeScript + Vite | User Interface |
| Backend | Node.js + Express | API Server |
| Database | PostgreSQL (RDS) | Data Persistence |
| Container Registry | AWS ECR | Docker Images |
| Orchestration | Kubernetes (EKS) | Container Management |
| Infrastructure | AWS (VPC, IAM, ALB) | Cloud Infrastructure |
| Monitoring | CloudWatch / Prometheus | Observability |
| CI/CD | GitHub Actions | Automation |

## Scalability Considerations

1. **Horizontal Scaling**: Backend API can scale horizontally behind ALB
2. **Database**: RDS with read replicas for read-heavy workloads
3. **Kubernetes**: Auto-scaling node groups based on pod demand
4. **Caching**: Redis for frequently accessed server configurations
5. **Load Balancing**: ALB distributes traffic across backend instances
6. **Pod Scaling**: HPA (Horizontal Pod Autoscaler) for MCP server pods

## High Availability

1. **Multi-AZ Deployment**: RDS and EKS across multiple availability zones
2. **Health Checks**: ALB health checks for backend, K8s probes for pods
3. **Auto-Recovery**: Kubernetes restarts failed pods automatically
4. **Backup**: Automated RDS backups with point-in-time recovery
5. **Disaster Recovery**: Cross-region backup strategy
