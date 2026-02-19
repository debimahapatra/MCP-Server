# How to Check Your Atlassian MCP Server

## Method 1: Check via UI (Easiest) ✅

1. **Open your UI**: http://localhost:5173
2. **Look at the server list** - Find `atlassian-mcp-server`
3. **Check the Status column**:
   - ✅ `running` = Server is deployed and running
   - ⚠️ `deploying` = Still starting up (wait a minute)
   - ❌ `failed` = Something went wrong (check logs)
   - ⚠️ `stopped` = Not deployed yet

4. **Click on the server row** to see details
5. **View Logs**: If there's a "Logs" button, click it to see pod logs

---

## Method 2: Check via kubectl Commands

### Step 1: Check Pod Status

```bash
# List all pods for Atlassian MCP server
kubectl get pods -n mcp-servers -l app=mcp-server-atlassian-mcp-server

# Expected output:
# NAME                                          READY   STATUS    RESTARTS   AGE
# mcp-server-atlassian-mcp-server-xxxxx-xxxxx   1/1     Running   0          2m
```

**Status meanings:**
- `Running` ✅ = Pod is healthy and running
- `Pending` ⏳ = Still starting up
- `CrashLoopBackOff` ❌ = Pod keeps crashing (check logs)
- `Error` ❌ = Pod failed to start

### Step 2: Check Pod Logs

```bash
# Get pod name first
POD=$(kubectl get pods -n mcp-servers -l app=mcp-server-atlassian-mcp-server -o jsonpath='{.items[0].metadata.name}')

# View logs
kubectl logs -n mcp-servers $POD --tail=50

# Or view logs in real-time
kubectl logs -n mcp-servers $POD -f
```

**What to look for:**
- ✅ No errors = Good
- ✅ "MCP Server started" or similar = Good
- ❌ "Error", "Failed", "Cannot connect" = Problem

### Step 3: Check Pod Details

```bash
# Get detailed pod information
kubectl describe pod -n mcp-servers -l app=mcp-server-atlassian-mcp-server
```

**Check for:**
- **Events**: Look for errors or warnings
- **Conditions**: All should be `True`
- **Environment Variables**: Verify they're set correctly

### Step 4: Verify Environment Variables

```bash
# Check if secret exists
kubectl get secret -n mcp-servers mcp-server-atlassian-mcp-server-secrets

# View secret (base64 encoded)
kubectl get secret -n mcp-servers mcp-server-atlassian-mcp-server-secrets -o yaml

# Decode a specific value (example)
kubectl get secret -n mcp-servers mcp-server-atlassian-mcp-server-secrets -o jsonpath='{.data.ATLASSIAN_API_TOKEN}' | base64 -d
```

---

## Method 3: Check via API Endpoints

### Step 1: Get Server ID

First, find your server ID from the UI or database, then use it in the API calls.

### Step 2: Check Server Status

```bash
# Replace <server-id> with your actual server ID from the UI
curl http://localhost:3000/api/servers/<server-id>/status
```

**Expected response:**
```json
{
  "serverId": "123",
  "status": "running",
  "podName": "mcp-server-atlassian-mcp-server-xxxxx-xxxxx",
  "namespace": "mcp-servers",
  "ready": true
}
```

### Step 3: Check Server Logs

```bash
# Get last 50 lines of logs
curl http://localhost:3000/api/servers/<server-id>/logs?tailLines=50
```

**Expected response:**
```json
{
  "serverId": "123",
  "logs": "npx: installed 1 in 2.3s\nMCP Server started...\n",
  "podName": "mcp-server-atlassian-mcp-server-xxxxx-xxxxx"
}
```

---

## Method 4: Test MCP Server Connection

### Option A: Connect Interactively

```bash
# Get pod name
POD=$(kubectl get pods -n mcp-servers -l app=mcp-server-atlassian-mcp-server -o jsonpath='{.items[0].metadata.name}')

# Connect to pod
kubectl exec -it -n mcp-servers $POD -- sh

# Inside the pod, the MCP server should be running
# You can check processes:
ps aux

# Or check if npx process is running:
ps aux | grep npx
```

### Option B: Test MCP Protocol (Advanced)

You can test the MCP protocol by sending JSON-RPC messages:

```bash
# Get pod name
POD=$(kubectl get pods -n mcp-servers -l app=mcp-server-atlassian-mcp-server -o jsonpath='{.items[0].metadata.name}')

# Send initialize message
echo '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2024-11-05","capabilities":{},"clientInfo":{"name":"test","version":"1.0"}}}' | kubectl exec -i -n mcp-servers $POD -- sh -c 'cat'
```

---

## Quick Health Check Script

Save this as `check-atlassian-mcp.sh`:

```bash
#!/bin/bash

NAMESPACE="mcp-servers"
LABEL="app=mcp-server-atlassian-mcp-server"

echo "🔍 Checking Atlassian MCP Server..."
echo ""

# Check pod status
echo "📦 Pod Status:"
kubectl get pods -n $NAMESPACE -l $LABEL

echo ""
echo "📋 Recent Logs:"
POD=$(kubectl get pods -n $NAMESPACE -l $LABEL -o jsonpath='{.items[0].metadata.name}' 2>/dev/null)
if [ -z "$POD" ]; then
    echo "❌ No pod found!"
else
    kubectl logs -n $NAMESPACE $POD --tail=10
fi

echo ""
echo "✅ Check complete!"
```

Run it:
```bash
chmod +x check-atlassian-mcp.sh
./check-atlassian-mcp.sh
```

---

## Common Issues & Solutions

### Issue: Pod Status is "CrashLoopBackOff"

**Check logs:**
```bash
kubectl logs -n mcp-servers -l app=mcp-server-atlassian-mcp-server --tail=50
```

**Common causes:**
- ❌ Missing or incorrect API token
- ❌ Wrong site URL format
- ❌ Invalid email address
- ❌ Package installation failed

**Solution:** Check environment variables in the UI and redeploy.

### Issue: Pod Status is "Pending"

**Check why:**
```bash
kubectl describe pod -n mcp-servers -l app=mcp-server-atlassian-mcp-server
```

**Common causes:**
- ⏳ Still pulling container image
- ⚠️ Resource constraints
- ⚠️ Node not ready

**Solution:** Wait a few minutes, or check cluster resources.

### Issue: Pod Status is "Running" but not responding

**Check if process is running:**
```bash
POD=$(kubectl get pods -n mcp-servers -l app=mcp-server-atlassian-mcp-server -o jsonpath='{.items[0].metadata.name}')
kubectl exec -n mcp-servers $POD -- ps aux
```

**Check logs for errors:**
```bash
kubectl logs -n mcp-servers $POD --tail=100
```

---

## Success Indicators ✅

Your Atlassian MCP server is working correctly if:

1. ✅ Pod status is `Running`
2. ✅ Logs show no errors
3. ✅ Environment variables are set correctly
4. ✅ API status endpoint returns `"status": "running"`
5. ✅ Process is running inside the pod

---

## Next Steps

Once verified, you can:
1. Use the MCP server from your applications
2. Query Jira issues and Confluence pages
3. Integrate with tools that support MCP protocol

For more information, see:
- `ATLASSIAN_MCP_SETUP.md` - Setup guide
- `examples/HOW_TO_TEST.md` - Testing examples
