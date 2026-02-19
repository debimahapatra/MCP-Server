# AWS EKS Setup Guide

## Prerequisites

Before creating an EKS cluster, ensure you have:

1. **AWS Account** with appropriate permissions
2. **AWS CLI** installed and configured (`aws configure`)
3. **kubectl** installed
4. **eksctl** installed (recommended) OR use AWS Console/CloudFormation

---

## Step 1: Install eksctl (Recommended)

**Windows:**
```powershell
# Using Chocolatey
choco install eksctl

# Or download from: https://github.com/weaveworks/eksctl/releases
```

**Mac:**
```bash
brew install eksctl
```

**Linux:**
```bash
curl --silent --location "https://github.com/weaveworks/eksctl/releases/latest/download/eksctl_$(uname -s)_amd64.tar.gz" | tar xz -C /tmp
sudo mv /tmp/eksctl /usr/local/bin
```

**Verify:**
```bash
eksctl version
```

---

## Step 2: Configure AWS CLI

```bash
aws configure
```

Enter:
- **AWS Access Key ID**
- **AWS Secret Access Key**
- **Default region** (e.g., `us-east-1`, `us-west-2`)
- **Default output format** (e.g., `json`)

**Verify:**
```bash
aws sts get-caller-identity
```

---

## Step 3: Create EKS Cluster

### Option A: Using eksctl (Easiest)

**Basic cluster:**
```bash
eksctl create cluster \
  --name mcp-cluster \
  --region us-east-1 \
  --nodegroup-name mcp-nodes \
  --node-type t3.medium \
  --nodes 2 \
  --nodes-min 1 \
  --nodes-max 3
```

**This will:**
- Create VPC, subnets, security groups
- Create EKS control plane
- Create node group (EC2 instances)
- Configure kubectl automatically
- Take ~15-20 minutes

### Option B: Using AWS Console

1. Go to **AWS Console** → **EKS** → **Clusters** → **Create cluster**
2. Choose **Standard** (not Fargate for now)
3. Configure:
   - **Name:** `mcp-cluster`
   - **Kubernetes version:** Latest (e.g., 1.28)
   - **VPC:** Create new or use existing
   - **Subnets:** Select at least 2 in different AZs
4. Create **Node Group:**
   - **Name:** `mcp-nodes`
   - **Instance type:** `t3.medium` (or `t3.small` for cost)
   - **Desired size:** 2
   - **Min size:** 1
   - **Max size:** 3
5. Click **Create** (takes ~15-20 minutes)

---

## Step 4: Configure kubectl

**If using eksctl:** Already configured automatically.

**If using Console:**
```bash
aws eks update-kubeconfig --name mcp-cluster --region us-east-1
```

**Verify:**
```bash
kubectl get nodes
```

Should show your nodes (e.g., 2 nodes).

---

## Step 5: Create Namespace

```bash
kubectl create namespace mcp-servers
```

---

## Step 6: Test Connection

```bash
# Check cluster info
kubectl cluster-info

# List nodes
kubectl get nodes

# List pods (should be empty in mcp-servers namespace)
kubectl get pods -n mcp-servers
```

---

## Step 7: Configure Backend to Use EKS

Once cluster is ready, update `backend/.env`:

```env
# Kubernetes Configuration
KUBECONFIG_PATH=~/.kube/config
KUBERNETES_NAMESPACE=mcp-servers
```

The backend will use `kubectl` config to connect to EKS.

---

## Cost Estimate

**EKS Control Plane:** ~$0.10/hour (~$72/month)
**Node Group (2x t3.medium):** ~$0.0416/hour per node (~$60/month for 2 nodes)
**Total:** ~$132/month (can reduce with smaller instances or fewer nodes)

**To reduce costs:**
- Use `t3.small` instead of `t3.medium`
- Use 1 node instead of 2
- Delete cluster when not in use (`eksctl delete cluster --name mcp-cluster`)

---

## Troubleshooting

**"Access Denied" errors:**
- Check IAM permissions (need `eks:CreateCluster`, `ec2:*`, `iam:*`)

**"kubectl get nodes" shows "NotReady":**
- Wait a few minutes for nodes to initialize
- Check node group status in AWS Console

**Cluster creation fails:**
- Check CloudFormation stack events in AWS Console
- Ensure you have sufficient service quotas (e.g., VPCs, subnets)

---

## Next Steps After EKS Setup

1. ✅ EKS cluster created
2. ✅ kubectl configured
3. ✅ Namespace `mcp-servers` created
4. ⏳ Implement Kubernetes client in backend
5. ⏳ Implement manifest generation
6. ⏳ Implement deploy/undeploy
