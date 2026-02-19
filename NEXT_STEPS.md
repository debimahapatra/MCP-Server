# Next Steps

## ✅ Done
- Backend running on http://localhost:3000
- Database connected, migrations applied
- **API routes implemented** (CRUD + deploy/undeploy/status/logs)

## API Endpoints (ready to use)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Health check |
| POST | `/api/servers` | Create server |
| GET | `/api/servers` | List all servers |
| GET | `/api/servers/:id` | Get one server |
| PUT | `/api/servers/:id` | Update server |
| DELETE | `/api/servers/:id` | Delete server |
| POST | `/api/servers/:id/deploy` | Deploy (stub) |
| POST | `/api/servers/:id/undeploy` | Undeploy (stub) |
| GET | `/api/servers/:id/status` | Get deployment status |
| GET | `/api/servers/:id/logs` | Get logs (stub) |

## 1. Test the API

With the backend running (`npm run dev` in `backend`):

**Create a server:**
```bash
curl -X POST http://localhost:3000/api/servers -H "Content-Type: application/json" -d "{\"name\":\"my-mcp\",\"description\":\"Test server\",\"serverType\":\"stdio\",\"command\":\"node\",\"arguments\":[\"server.js\"],\"environmentVariables\":[{\"key\":\"NODE_ENV\",\"value\":\"development\"}]}"
```

**List servers:**
```bash
curl http://localhost:3000/api/servers
```

**Health check:**
```bash
curl http://localhost:3000/health
```

Or use Postman/Insomnia to test the endpoints.

## 2. Build the frontend (recommended next)

- Start frontend: `cd frontend && npm run dev` (runs on http://localhost:5173)
- Add **ServerForm** (name, description, server type, command, args, env vars)
- Add **ServerList** (table with edit/delete/deploy)
- Connect forms to the API (already set up in `frontend/src/services/api.ts`)

## 3. Later

- Kubernetes integration (real deploy/undeploy, logs)
- Auth (e.g. JWT) if needed
- Validation (e.g. express-validator)

Start with testing the API, then build the UI.
