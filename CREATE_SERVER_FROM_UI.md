# Create an MCP Server from the UI

## Prerequisites
- **Backend** running: `cd backend && npm run dev` → http://localhost:3000
- **Frontend** running: `cd frontend && npm run dev` → http://localhost:5173

## Steps

1. **Open the app**  
   Go to **http://localhost:5173** in your browser.

2. **Click "+ New Server"**  
   The form appears below.

3. **Fill the form**
   - **Server Name** * (required): e.g. `github-mcp-server`
   - **Description** (optional): e.g. `MCP server for GitHub API`
   - **Server Type**: choose `stdio` (or sse, websocket, http)
   - **Command** * (required): e.g. `node` or `npx`
   - **Arguments**: e.g. `server.js` or `@modelcontextprotocol/server-github` (add rows as needed)
   - **Environment Variables** (optional): e.g. Key `GITHUB_TOKEN`, Value `your-token`, check Secret if needed

4. **Click "Create Server"**  
   The server is saved and the list refreshes. You should see a success message and the new server in the table.

5. **Optional**
   - **Edit**: click **Edit** on a row to change the config.
   - **Deploy**: click **Deploy** (stub for now; real deploy when Kubernetes is wired).
   - **Delete**: click **Delete** and confirm to remove the server.

## Example: GitHub-style MCP server

| Field | Value |
|-------|--------|
| Server Name | `github-mcp` |
| Description | `GitHub MCP server` |
| Server Type | `stdio` |
| Command | `npx` |
| Arguments | `-y`, `@modelcontextprotocol/server-github` |
| Env vars | `GITHUB_PERSONAL_ACCESS_TOKEN` = `your-token` (mark Secret) |

## Troubleshooting

- **"Failed to load servers"** → Backend not running or wrong URL. Ensure backend is on port 3000 and frontend uses `http://localhost:3000/api` (default).
- **Create/Update fails** → Check backend terminal for errors; ensure name is unique and command is non-empty.
- **CORS errors** → Backend has `cors()` enabled; restart backend and try again.
