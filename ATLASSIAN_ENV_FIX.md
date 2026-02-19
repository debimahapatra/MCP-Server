# Fix: Atlassian MCP Server Environment Variables

## Problem

The `@xuandev/atlassian-mcp` package expects different environment variable names than what was configured.

**Error:**
```
Error: Missing required configuration: domain
Environment variables: ATLASSIAN_DOMAIN, ATLASSIAN_EMAIL, ATLASSIAN_API_TOKEN
```

## Solution

### Correct Environment Variables

| Key | Value | Secret? | Notes |
|-----|-------|---------|-------|
| `ATLASSIAN_DOMAIN` | `mahapatradebi17.atlassian.net` | ❌ No | **Domain only** (no `https://`) |
| `ATLASSIAN_EMAIL` | `mahapatradebi17@gmail.com` | ❌ No | Your Atlassian email |
| `ATLASSIAN_API_TOKEN` | `your-api-token` | ✅ Yes | Your API token |

### Wrong Variables (Remove These)

- ❌ `ATLASSIAN_SITE_URL` - Wrong variable name
- ❌ `https://mahapatradebi17.atlassian.net` - Should be domain only

---

## Steps to Fix

1. **Open UI**: http://localhost:5173
2. **Edit** `atlassian-mcp-server`
3. **Update Environment Variables**:
   - **Remove**: `ATLASSIAN_SITE_URL`
   - **Add/Update**:
     - `ATLASSIAN_DOMAIN` = `mahapatradebi17.atlassian.net` (no `https://`)
     - `ATLASSIAN_EMAIL` = `mahapatradebi17@gmail.com`
     - `ATLASSIAN_API_TOKEN` = `your-token` (mark as Secret ✅)
4. Click **"Update Server"**
5. **Undeploy** (if currently deployed)
6. **Deploy** again

---

## Verification

After updating and redeploying:

```bash
# Check pod status
kubectl get pods -n mcp-servers -l app=mcp-server-atlassian-mcp-server

# Check logs (should show no errors)
kubectl logs -n mcp-servers -l app=mcp-server-atlassian-mcp-server --tail=30
```

The pod should show `Running` status without the "Missing required configuration" error.

---

## Summary

**Key Points:**
- ✅ Use `ATLASSIAN_DOMAIN` (not `ATLASSIAN_SITE_URL`)
- ✅ Domain only: `mahapatradebi17.atlassian.net` (no `https://`)
- ✅ Keep `ATLASSIAN_EMAIL` and `ATLASSIAN_API_TOKEN` as they are
