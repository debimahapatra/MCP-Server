# AWS Resources Cleanup Guide

## Resources Created Today

### 1. EKS Cluster
- **Name**: `mcp-cluster` (or check your actual cluster name)
- **Region**: `us-east-1`
- **Type**: Standard EKS cluster

### 2. EKS Node Group
- **Name**: `mcp-nodes` (or check your actual node group name)
- **Instance Type**: `t3.medium` (or `t3.small`)
- **Node Count**: 2 nodes (or check your actual count)

### 3. Kubernetes Resources (in namespace `mcp-servers`)
- **Namespace**: `mcp-servers`
- **Deployments**: Various MCP server deployments
- **ConfigMaps**: Server configurations
- **Secrets**: API tokens and credentials
- **Pods**: Running MCP server instances

### 4. AWS Infrastructure (Created by eksctl)
- **VPC**: Auto-created VPC for EKS
- **Subnets**: Public and private subnets
- **Security Groups**: EKS cluster and node group security groups
- **IAM Roles**: EKS cluster service role and node group instance role
- **CloudFormation Stacks**: eksctl creates CloudFormation stacks

---

## Step-by-Step Cleanup

### Step 1: Delete Kubernetes Resources (Optional - they'll be deleted with cluster)

```bash
# List all resources in namespace
kubectl get all -n mcp-servers

# Delete all deployments
kubectl delete deployments --all -n mcp-servers

# Delete all configmaps
kubectl delete configmaps --all -n mcp-servers

# Delete all secrets
kubectl delete secrets --all -n mcp-servers

# Delete namespace (this deletes everything in it)
kubectl delete namespace mcp-servers
```

### Step 2: Delete EKS Cluster (Deletes Everything)

**Deletion time: ~10–15 minutes** (sometimes up to ~20 min). You can close the terminal; deletion continues in AWS.

**Option A: Using eksctl (Recommended - Easiest)**

```bash
# Delete cluster (this deletes everything: cluster, node group, VPC, etc.)
eksctl delete cluster --name mcp-cluster --region us-east-1

# If you're not sure of the cluster name, list clusters first:
eksctl get cluster --region us-east-1
```

**Option B: Using AWS Console**

1. Go to **AWS Console** → **EKS** → **Clusters**
2. Select your cluster (`mcp-cluster`)
3. Click **Delete**
4. Confirm deletion
5. Wait for deletion to complete (~10-15 minutes)

**Option C: Using AWS CLI**

```bash
# Delete node group first
aws eks delete-nodegroup --cluster-name mcp-cluster --nodegroup-name mcp-nodes --region us-east-1

# Wait for node group deletion (check status)
aws eks describe-nodegroup --cluster-name mcp-cluster --nodegroup-name mcp-nodes --region us-east-1

# Delete cluster
aws eks delete-cluster --name mcp-cluster --region us-east-1
```

### Step 3: Verify Deletion

```bash
# Check clusters (should be empty or show "DELETING")
eksctl get cluster --region us-east-1

# Or using AWS CLI
aws eks list-clusters --region us-east-1

# Check CloudFormation stacks (eksctl creates these)
aws cloudformation list-stacks --region us-east-1 --stack-status-filter DELETE_COMPLETE
```

### Step 4: Clean Up kubectl Config (Optional)

```bash
# Remove cluster from kubectl config
kubectl config delete-context <cluster-context-name>

# Or remove entire config file (if you only had this cluster)
# Windows PowerShell:
Remove-Item $env:USERPROFILE\.kube\config

# Or manually edit: ~/.kube/config
```

---

## Important Notes

### ⚠️ What Gets Deleted

When you delete the EKS cluster with `eksctl delete cluster`:
- ✅ EKS cluster
- ✅ Node group and EC2 instances
- ✅ VPC and subnets (if created by eksctl)
- ✅ Security groups
- ✅ IAM roles (if created by eksctl)
- ✅ CloudFormation stacks
- ✅ All Kubernetes resources (pods, deployments, etc.)

### ⚠️ What Doesn't Get Deleted

- ❌ ECR repositories (if you created any)
- ❌ RDS databases (if you created any)
- ❌ S3 buckets (if you created any)
- ❌ Manual IAM users/roles (not created by eksctl)
- ❌ Load balancers created outside eksctl

### 💰 Cost Savings

After deletion:
- **EKS Control Plane**: ~$0.10/hour = **$0 saved**
- **Node Group**: ~$0.08/hour (2x t3.medium) = **$0 saved**
- **Total**: **~$132/month saved** when cluster is deleted

---

## Quick Cleanup Script

Save this as `cleanup-aws.sh` (or `cleanup-aws.ps1` for PowerShell):

**Bash (Linux/Mac/Git Bash):**
```bash
#!/bin/bash
CLUSTER_NAME="mcp-cluster"
REGION="us-east-1"

echo "Deleting EKS cluster: $CLUSTER_NAME"
eksctl delete cluster --name $CLUSTER_NAME --region $REGION

echo "Cleanup complete!"
```

**PowerShell (Windows):**
```powershell
$CLUSTER_NAME = "mcp-cluster"
$REGION = "us-east-1"

Write-Host "Deleting EKS cluster: $CLUSTER_NAME" -ForegroundColor Yellow
eksctl delete cluster --name $CLUSTER_NAME --region $REGION

Write-Host "Cleanup complete!" -ForegroundColor Green
```

Run it:
```bash
# Bash
chmod +x cleanup-aws.sh
./cleanup-aws.sh

# PowerShell
.\cleanup-aws.ps1
```

---

## Verification Checklist

After cleanup, verify:

- [ ] `eksctl get cluster` shows no clusters (or only "DELETING")
- [ ] AWS Console → EKS → Clusters shows no clusters
- [ ] AWS Console → EC2 → Instances shows no EKS node instances
- [ ] AWS Console → CloudFormation shows stacks in DELETE_COMPLETE status
- [ ] `kubectl get nodes` shows "Unable to connect" (expected)

---

## Troubleshooting

**Cluster deletion stuck:**
- Check CloudFormation stack events in AWS Console
- Manually delete dependent resources (node groups, security groups)
- Contact AWS Support if needed

**Resources still showing costs:**
- Check AWS Cost Explorer
- Verify all resources are deleted
- Some resources may take a few hours to stop billing

---

## Next Steps

After cleanup:
1. ✅ All AWS resources deleted
2. ✅ No ongoing costs
3. ✅ Ready to recreate tomorrow using `AWS_SETUP.md`
