# Option A vs Option B: How to Run MCP Servers

## Option A: Generic Base Image (Recommended for MVP)

### How It Works
- **One base image** (e.g., `node:20-alpine`) used for all MCP servers
- Pod's `command` and `args` are set from your DB config
- Environment variables injected via ConfigMap/Secret
- **No build step** - just deploy with different commands

### Example Flow
1. User creates server config in UI:
   - Command: `npx`
   - Args: `-y`, `@modelcontextprotocol/server-github`
   - Env: `GITHUB_PERSONAL_ACCESS_TOKEN=xxx`

2. Backend generates Kubernetes Deployment:
   ```yaml
   containers:
   - image: node:20-alpine
     command: ["npx"]
     args: ["-y", "@modelcontextprotocol/server-github"]
     env:
     - name: GITHUB_PERSONAL_ACCESS_TOKEN
       valueFrom:
         secretKeyRef:
           name: github-mcp-server-secrets
           key: GITHUB_PERSONAL_ACCESS_TOKEN
   ```

3. Kubernetes pulls `node:20-alpine` (if not cached)
4. Pod runs `npx -y @modelcontextprotocol/server-github` with env vars

### Pros
- ✅ **Simple** - No build process
- ✅ **Fast** - Deploy immediately
- ✅ **Flexible** - Works with any npm package
- ✅ **No ECR needed** - Uses public Docker Hub images
- ✅ **Easy updates** - Change command/args in UI, redeploy

### Cons
- ❌ **Slower startup** - `npx` downloads packages on first run
- ❌ **No customization** - Can't pre-install dependencies
- ❌ **Larger images** - Base image may include unused tools

---

## Option B: Custom Image Per Server

### How It Works
- **Build a Docker image** for each MCP server configuration
- Image contains the specific MCP server code + dependencies
- Push image to **AWS ECR** (Elastic Container Registry)
- Deploy using that specific image

### Example Flow

#### Step 1: User Creates Server Config in UI
- Name: `github-mcp-server`
- Command: `npx`
- Args: `-y`, `@modelcontextprotocol/server-github`
- Env: `GITHUB_PERSONAL_ACCESS_TOKEN=xxx`

#### Step 2: Backend Builds Custom Docker Image

**Backend would need to:**

1. **Create Dockerfile dynamically:**
   ```dockerfile
   FROM node:20-alpine
   RUN npx -y @modelcontextprotocol/server-github --help || true
   # Pre-install the package
   ENTRYPOINT ["npx"]
   CMD ["-y", "@modelcontextprotocol/server-github"]
   ```

2. **Build Docker image:**
   ```bash
   docker build -t github-mcp-server:latest .
   ```

3. **Tag for ECR:**
   ```bash
   docker tag github-mcp-server:latest \
     123456789012.dkr.ecr.us-east-1.amazonaws.com/mcp-servers/github-mcp-server:latest
   ```

4. **Push to ECR:**
   ```bash
   aws ecr get-login-password --region us-east-1 | \
     docker login --username AWS --password-stdin \
     123456789012.dkr.ecr.us-east-1.amazonaws.com
   docker push 123456789012.dkr.ecr.us-east-1.amazonaws.com/mcp-servers/github-mcp-server:latest
   ```

5. **Generate Kubernetes Deployment:**
   ```yaml
   containers:
   - image: 123456789012.dkr.ecr.us-east-1.amazonaws.com/mcp-servers/github-mcp-server:latest
     env:
     - name: GITHUB_PERSONAL_ACCESS_TOKEN
       valueFrom:
         secretKeyRef:
           name: github-mcp-server-secrets
           key: GITHUB_PERSONAL_ACCESS_TOKEN
   ```

### What Needs to Be Done for Option B

#### Infrastructure Setup:
1. **Create ECR Repository:**
   ```bash
   aws ecr create-repository --repository-name mcp-servers --region us-east-1
   ```

2. **Backend needs Docker:**
   - Backend server must have Docker installed
   - Or use Docker-in-Docker, or remote Docker daemon
   - Or use AWS CodeBuild/ECS BuildKit for building

3. **IAM Permissions:**
   - Backend needs `ecr:GetAuthorizationToken`
   - Backend needs `ecr:BatchCheckLayerAvailability`
   - Backend needs `ecr:GetDownloadUrlForLayer`
   - Backend needs `ecr:BatchGetImage`
   - Backend needs `ecr:PutImage`
   - Backend needs `ecr:InitiateLayerUpload`
   - Backend needs `ecr:UploadLayerPart`
   - Backend needs `ecr:CompleteLayerUpload`

#### Code Implementation:
1. **Dockerfile Generator Service:**
   - Generate Dockerfile based on server config
   - Handle different base images (node, python, etc.)
   - Pre-install packages if needed

2. **Docker Build Service:**
   - Build images using Docker API or CLI
   - Handle build errors
   - Tag images with server name + version

3. **ECR Service:**
   - Authenticate with ECR
   - Push images to ECR
   - Handle image versioning/tags

4. **Image Management:**
   - Track image URIs in database
   - Clean up old images
   - Handle image build failures

5. **Deployment Updates:**
   - Use custom image URI instead of base image
   - Update deployment when image changes

### Pros
- ✅ **Faster startup** - Packages pre-installed
- ✅ **Customizable** - Can add custom code/configs
- ✅ **Version control** - Tag images with versions
- ✅ **Optimized** - Smaller images with only needed deps
- ✅ **Production-ready** - Standard container workflow

### Cons
- ❌ **Complex** - Requires Docker, ECR, build process
- ❌ **Slower deploy** - Build + push takes time (2-5 min)
- ❌ **More AWS setup** - ECR repository, IAM permissions
- ❌ **Resource intensive** - Backend needs Docker/build tools
- ❌ **Cost** - ECR storage costs, build compute costs

---

## Comparison Summary

| Aspect | Option A (Generic) | Option B (Custom) |
|--------|-------------------|-------------------|
| **Setup Complexity** | Low | High |
| **Deploy Speed** | Fast (~30s) | Slow (2-5 min) |
| **Startup Speed** | Slower (downloads deps) | Faster (pre-installed) |
| **Flexibility** | High (any npm package) | Medium (needs rebuild) |
| **AWS Requirements** | EKS only | EKS + ECR + IAM |
| **Backend Requirements** | K8s client only | K8s client + Docker + ECR client |
| **Cost** | Lower | Higher (ECR storage) |
| **Best For** | MVP, Development | Production, Performance |

---

## Recommendation

**Start with Option A** because:
1. ✅ Faster to implement (no Docker/ECR setup)
2. ✅ Works immediately for testing
3. ✅ Easier to debug
4. ✅ Can migrate to Option B later if needed

**Consider Option B** if:
- You need faster pod startup times
- You want to customize/pre-install dependencies
- You're deploying to production at scale
- You have Docker infrastructure already set up

---

## Hybrid Approach (Future)

You could support both:
- **Option A by default** - Quick deploy for most servers
- **Option B as option** - Checkbox "Build custom image" for performance-critical servers
