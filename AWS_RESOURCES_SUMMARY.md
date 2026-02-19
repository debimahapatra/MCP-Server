# AWS Resources Summary

## Resources Created Today

### EKS Cluster
- **Name**: `mcp-cluster`
- **Region**: `us-east-1`
- **Kubernetes Version**: Latest (auto-selected by eksctl)
- **Status**: Active

### Node Group
- **Name**: `mcp-nodes`
- **Instance Type**: `t3.medium` (or `t3.small` if using budget setup)
- **Node Count**: 2 nodes (or 1 if using budget setup)
- **Min Nodes**: 1
- **Max Nodes**: 3

### Kubernetes Namespace
- **Name**: `mcp-servers`
- **Purpose**: All MCP server deployments run in this namespace

### Infrastructure (Auto-created by eksctl)
- **VPC**: Auto-created VPC for EKS cluster
- **Subnets**: Public and private subnets across availability zones
- **Security Groups**: 
  - EKS cluster security group
  - Node group security group
- **IAM Roles**:
  - EKS cluster service role
  - Node group instance role
- **CloudFormation Stacks**: eksctl creates and manages CloudFormation stacks

---

## Configuration Files

### Backend Environment (`backend/.env`)
```env
KUBECONFIG_PATH=~/.kube/config
KUBERNETES_NAMESPACE=mcp-servers
AWS_REGION=us-east-1
MCP_BASE_IMAGE=node:20-alpine
```

### kubectl Config
- **Location**: `~/.kube/config` (Windows: `C:\Users\<username>\.kube\config`)
- **Context**: Auto-configured by eksctl or `aws eks update-kubeconfig`

---

## Commands Reference

### Check Cluster Status
```bash
eksctl get cluster --region us-east-1
aws eks describe-cluster --name mcp-cluster --region us-east-1
```

### Check Nodes
```bash
kubectl get nodes
kubectl get nodes -o wide
```

### Check Kubernetes Resources
```bash
kubectl get all -n mcp-servers
kubectl get deployments -n mcp-servers
kubectl get pods -n mcp-servers
kubectl get configmaps -n mcp-servers
kubectl get secrets -n mcp-servers
```

### Check Costs
```bash
# View CloudFormation stacks (created by eksctl)
aws cloudformation list-stacks --region us-east-1

# Check EC2 instances
aws ec2 describe-instances --region us-east-1 --filters "Name=tag:eks:cluster-name,Values=mcp-cluster"
```

---

## Cost Breakdown

### Monthly Costs (Standard Setup)
- **EKS Control Plane**: ~$72/month ($0.10/hour)
- **Node Group (2x t3.medium)**: ~$60/month ($0.0416/hour per node)
- **Total**: **~$132/month**

### Monthly Costs (Budget Setup)
- **EKS Control Plane**: ~$72/month ($0.10/hour)
- **Node Group (1x t3.small)**: ~$15/month ($0.0208/hour)
- **Total**: **~$87/month**

### Cost Optimization Tips
1. Use `t3.small` instead of `t3.medium`
2. Use 1 node instead of 2
3. **Delete cluster when not in use** (biggest savings!)
4. Use spot instances (advanced)

---

## Cleanup Commands

### Quick Cleanup
```bash
eksctl delete cluster --name mcp-cluster --region us-east-1
```

### Verify Deletion
```bash
eksctl get cluster --region us-east-1
aws eks list-clusters --region us-east-1
```

---

## Setup Commands

### Quick Setup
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

kubectl create namespace mcp-servers
```

### Verify Setup
```bash
kubectl get nodes
kubectl get namespace mcp-servers
```

---

## Important Notes

### What Gets Deleted
When you run `eksctl delete cluster`:
- ✅ EKS cluster
- ✅ Node group and EC2 instances
- ✅ VPC and subnets (if created by eksctl)
- ✅ Security groups
- ✅ IAM roles (if created by eksctl)
- ✅ CloudFormation stacks
- ✅ All Kubernetes resources

### What Doesn't Get Deleted
- ❌ ECR repositories (if created separately)
- ❌ RDS databases (if created separately)
- ❌ S3 buckets (if created separately)
- ❌ Manual IAM users/roles
- ❌ Load balancers created outside eksctl

### Backup Before Deletion
Before deleting, you may want to:
1. Export server configurations from database
2. Save any important Kubernetes manifests
3. Note down any custom configurations

---

## Files Created Today

### Documentation
- `AWS_CLEANUP.md` - Cleanup instructions
- `AWS_SETUP.md` - Setup instructions
- `AWS_RESOURCES_SUMMARY.md` - This file

### Scripts (Optional)
- `cleanup-aws.sh` / `cleanup-aws.ps1` - Cleanup script
- `setup-aws.sh` / `setup-aws.ps1` - Setup script

---

## Tomorrow's Checklist

When resuming work:

1. [ ] Run `AWS_SETUP.md` to recreate cluster
2. [ ] Verify cluster: `kubectl get nodes`
3. [ ] Verify namespace: `kubectl get namespace mcp-servers`
4. [ ] Start backend: `cd backend && npm run dev`
5. [ ] Start frontend: `cd frontend && npm run dev`
6. [ ] Open UI: http://localhost:5173
7. [ ] Recreate MCP servers via UI
8. [ ] Deploy and test

---

## Support

If you encounter issues:
1. Check `AWS_SETUP.md` troubleshooting section
2. Check AWS Console → CloudFormation for stack events
3. Check `kubectl get events -n mcp-servers` for Kubernetes events
4. Review logs: `kubectl logs -n mcp-servers <pod-name>`
