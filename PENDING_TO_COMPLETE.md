# What’s Done vs What’s Pending (Your Use Case)

Your use case: **UI to configure MCP servers (name, description, type, command, args, env vars) and deploy them to Kubernetes on AWS.**

---

## Done

| Area | Status |
|------|--------|
| **UI** | Server form (name, description, type, command, arguments, env vars). Server list with Edit / Delete / Deploy. |
| **Backend API** | CRUD for servers. Deploy / undeploy / status / logs endpoints (deploy and logs are stubs). |
| **Database** | PostgreSQL `mcpmanager`. Tables: `servers`, `deployments`. Data from UI is saved here. |
| **Create from UI** | Creating/editing/deleting a server in the UI saves/updates/deletes in the DB. |

---

## Pending (to complete the use case)

### 1. Real “Deploy” (high impact)

- **Now:** Deploy only creates a row in `deployments` with status `deploying` and returns. No process or pod is started.
- **Needed:** When user clicks Deploy, the backend should:
  - Read server config from DB.
  - Build Kubernetes manifests (Deployment + optional ConfigMap/Secret for env vars).
  - Apply them to a cluster (e.g. create/update Pods).
  - Update deployment status from cluster (e.g. running/failed).
- **Implies:** Kubernetes client in backend (e.g. `@kubernetes/client-node`), manifest generation from server config, and a cluster to talk to (local minikube/kind or AWS EKS).

### 2. Real “Undeploy”

- **Now:** Only updates DB status to `stopped`.
- **Needed:** Call Kubernetes API to delete the Deployment (and related resources) for that server.

### 3. Real status and logs

- **Now:** Status is from DB only. Logs endpoint returns a placeholder.
- **Needed:** Status from Kubernetes (Pod phase/conditions). Logs from the Pod (e.g. `kubectl logs`-equivalent via K8s API).

### 4. AWS / production path (if you want “deploy to Kubernetes on AWS”)

- **Now:** Local PostgreSQL; no AWS.
- **Needed (when you’re ready):**
  - EKS cluster (or another K8s cluster).
  - ECR (or other registry) if you run MCP servers as container images.
  - Backend configured with kubeconfig or in-cluster config so it can talk to that cluster.
  - Optionally: RDS for PostgreSQL instead of local DB; VPC/security/IAM as per your PLAN.md.

### 5. Optional improvements

- **Auth:** Login / API keys so only authorized users can create or deploy.
- **Validation:** Stricter validation (e.g. express-validator) and clearer errors.
- **Logs in UI:** Real log stream in the frontend from the backend’s logs API.

---

## Minimal path to “complete” the use case

1. **Implement real Deploy:** Kubernetes client + manifest generation + apply to a cluster (local or EKS).  
2. **Implement real Undeploy:** Delete Deployment (and related resources) in that cluster.  
3. **Wire status (and optionally logs):** Read Pod status and logs from the cluster and expose them via your existing API so the UI can show real status and logs.

After that, your flow is: **configure in UI → save in DB → Deploy → actually run in Kubernetes**. AWS is the next step when you want that cluster to be EKS and to add ECR/RDS etc.
