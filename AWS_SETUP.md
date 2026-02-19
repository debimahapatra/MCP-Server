# AWS Resources Setup Guide (Quick Start)

Use this guide to recreate all AWS resources for the MCP Server Manager.

**If you previously deleted the cluster:** Your kubeconfig still points at the old cluster URL. After creating a new cluster, you must run `aws eks update-kubeconfig` (Step 3) and create the namespace again (Step 4). Otherwise the backend will show `getaddrinfo ENOTFOUND ...eks.amazonaws.com`.

---

## Prerequisites

Before starting, ensure you have:

- [ ] AWS Account with appropriate permissions
- [ ] AWS CLI installed and configured (`aws configure`)
- [ ] `kubectl` installed
- [ ] `eksctl` installed (recommended)

**Verify:**
```bash
aws --version
kubectl version --client
eksctl version
```

---

## Step 1: Configure AWS CLI

```bash
aws configure
```

Enter:
- **AWS Access Key ID**: Your access key
- **AWS Secret Access Key**: Your secret key
- **Default region**: `us-east-1`
- **Default output format**: `json`

**Verify:**
```bash
aws sts get-caller-identity
```

---

## Step 2: Create EKS Cluster

### Using eksctl (Recommended - Easiest)

```bash
eksctl create cluster \
  --name mcp-cluster \
  --region us-east-1 \
  --nodegroup-name mcp-nodes \
  --node-type t3.medium \
  --nodes 2 \
  --nodes-min 1 \
  --nodes-max 3 \
  --managed
```

```

**Single line (copy-paste):**
```bash
eksctl create cluster --name mcp-cluster --region us-east-1 --nodegroup-name mcp-nodes --node-type t3.medium --nodes 2 --nodes-min 1 --nodes-max 3 --managed
```

**This will:**
- Create VPC, subnets, security groups automatically
- Create EKS control plane
- Create node group with 2 EC2 instances (t3.medium)
- Configure kubectl automatically
- **Takes ~15-20 minutes**

**Cost:** ~$132/month (can reduce with smaller instances)

### Alternative: Smaller/Cheaper Setup

```bash
eksctl create cluster \
  --name mcp-cluster \
  --region us-east-1 \
  --nodegroup-name mcp-nodes \
  --node-type t3.small \
  --nodes 1 \
  --nodes-min 1 \
  --nodes-max 2 \
  --managed
```

**Cost:** ~$72/month (EKS) + ~$15/month (1x t3.small) = **~$87/month**

---

## Step 3: Verify Cluster and Update kubeconfig

**Important:** If you recreated the cluster after deleting it, your kubeconfig still points to the old (deleted) cluster. You must run `update-kubeconfig` so `kubectl` and the backend use the new cluster.

```bash
# Check cluster status
eksctl get cluster --region us-east-1

# Point kubectl at this cluster (required after creating a new cluster)
aws eks update-kubeconfig --name mcp-cluster --region us-east-1

# Verify kubectl connection
kubectl get nodes

# Should show 2 nodes (or 1 if using smaller setup)
```

---

## Step 4: Create Namespace

```bash
kubectl create namespace mcp-servers
```

**Verify:**
```bash
kubectl get namespace mcp-servers
```

---

## Step 5: Configure Backend

Update `backend/.env`:

```env
# Kubernetes Configuration
KUBECONFIG_PATH=~/.kube/config
KUBERNETES_NAMESPACE=mcp-servers

# AWS Configuration
AWS_REGION=us-east-1

# MCP Server Base Image
MCP_BASE_IMAGE=node:20-alpine
```

**Note:** The backend uses `kubectl` commands, so it will automatically use the configured kubeconfig.

---

## Step 6: Test Deployment

1. **Start backend:**
   ```bash
   cd backend
   npm run dev
   ```

2. **Start frontend:**
   ```bash
   cd frontend
   npm run dev
   ```

3. **Open UI:** http://localhost:5173

4. **Create a test server:**
   - Name: `test-server`
   - Type: `stdio`
   - Command: `echo`
   - Arguments: `hello world`
   - Click "Create Server"

5. **Deploy:**
   - Click "Deploy" on the test server
   - Check status (should show "running" after a minute)

6. **Verify in Kubernetes:**
   ```bash
   kubectl get pods -n mcp-servers
   kubectl get deployments -n mcp-servers
   ```

---

## Step 7: Verify Everything Works

```bash
# Check cluster info
kubectl cluster-info

# List all resources
kubectl get all -n mcp-servers

# Check pod logs (replace <pod-name> with actual pod name)
kubectl logs -n mcp-servers <pod-name>
```

---

## Quick Setup Script

Save this as `setup-aws.sh` (or `setup-aws.ps1` for PowerShell):

**Bash:**
```bash
#!/bin/bash
set -e

CLUSTER_NAME="mcp-cluster"
REGION="us-east-1"
NODE_TYPE="t3.medium"
NODES=2

echo "Creating EKS cluster: $CLUSTER_NAME"
eksctl create cluster \
  --name $CLUSTER_NAME \
  --region $REGION \
  --nodegroup-name mcp-nodes \
  --node-type $NODE_TYPE \
  --nodes $NODES \
  --nodes-min 1 \
  --nodes-max 3 \
  --managed

echo "Creating namespace..."
kubectl create namespace mcp-servers

echo "Verifying cluster..."
kubectl get nodes

echo "Setup complete!"
echo "Cluster name: $CLUSTER_NAME"
echo "Region: $REGION"
echo "Namespace: mcp-servers"
```

**PowerShell:**
```powershell
$CLUSTER_NAME = "mcp-cluster"
$REGION = "us-east-1"
$NODE_TYPE = "t3.medium"
$NODES = 2

Write-Host "Creating EKS cluster: $CLUSTER_NAME" -ForegroundColor Yellow
eksctl create cluster `
  --name $CLUSTER_NAME `
  --region $REGION `
  --nodegroup-name mcp-nodes `
  --node-type $NODE_TYPE `
  --nodes $NODES `
  --nodes-min 1 `
  --nodes-max 3 `
  --managed

Write-Host "Creating namespace..." -ForegroundColor Yellow
kubectl create namespace mcp-servers

Write-Host "Verifying cluster..." -ForegroundColor Yellow
kubectl get nodes

Write-Host "Setup complete!" -ForegroundColor Green
Write-Host "Cluster name: $CLUSTER_NAME"
Write-Host "Region: $REGION"
Write-Host "Namespace: mcp-servers"
```

---

## Configuration Summary

After setup, you should have:

| Resource | Name/Value |
|----------|------------|
| **EKS Cluster** | `mcp-cluster` |
| **Region** | `us-east-1` |
| **Node Group** | `mcp-nodes` |
| **Node Type** | `t3.medium` (or `t3.small`) |
| **Node Count** | 2 (or 1) |
| **Namespace** | `mcp-servers` |
| **kubectl Config** | `~/.kube/config` |

---

## Cost Estimate

**Standard Setup (2x t3.medium):**
- EKS Control Plane: ~$72/month
- Node Group: ~$60/month
- **Total: ~$132/month**

**Budget Setup (1x t3.small):**
- EKS Control Plane: ~$72/month
- Node Group: ~$15/month
- **Total: ~$87/month**

**Remember:** Delete cluster when not in use to avoid costs!

---

## Troubleshooting

**"Access Denied" errors:**
- Check IAM permissions (need `eks:CreateCluster`, `ec2:*`, `iam:*`)
- Verify AWS credentials: `aws sts get-caller-identity`

**"kubectl get nodes" shows "NotReady":**
- Wait 5-10 minutes for nodes to initialize
- Check node group status in AWS Console

**Cluster creation fails:**
- Check CloudFormation stack events in AWS Console
- Ensure you have sufficient service quotas
- Try smaller instance types or fewer nodes

**Backend can't connect:**
- Verify `kubectl get nodes` works
- Check `KUBECONFIG_PATH` in `backend/.env`
- Ensure namespace exists: `kubectl get namespace mcp-servers`

**`getaddrinfo ENOTFOUND ...eks.amazonaws.com`:**
- The cluster was deleted or kubeconfig points to the wrong cluster. Create a new cluster, then run:
  ```bash
  aws eks update-kubeconfig --name mcp-cluster --region us-east-1
  kubectl create namespace mcp-servers
  ```
- Optional workaround if DNS to EKS still fails: start `kubectl proxy --port=8001` and add `KUBERNETES_PROXY=http://localhost:8001` to `backend/.env`, then restart the backend.

---

## Next Steps

After setup:
1. ✅ EKS cluster created
2. ✅ kubectl configured
3. ✅ Namespace created
4. ✅ Backend configured
5. ✅ Ready to deploy MCP servers via UI

**Start deploying:**
- Open http://localhost:5173
- Create and deploy MCP servers
- Monitor via UI or `kubectl`
