# Database Setup Guide

## Prerequisites

You have pgAdmin installed, which means PostgreSQL is running on your machine.

## Step 1: Create Database in pgAdmin

1. Open **pgAdmin**
2. Connect to your PostgreSQL server (usually `localhost`)
3. Right-click on **Databases** → **Create** → **Database**
4. Database name: `mcpmanager` (or any name you prefer)
5. Click **Save**

## Step 2: Configure Connection

1. Copy `.env.example` to `.env`:
   ```bash
   cd backend
   copy .env.example .env
   ```

2. Edit `.env` file with your PostgreSQL credentials:
   ```env
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=mcpmanager
   DB_USER=postgres          # Your PostgreSQL username
   DB_PASSWORD=your_password # Your PostgreSQL password
   ```

## Step 3: Run Migrations

The migrations will run automatically when you start the server, OR you can run them manually:

```bash
cd backend
npm run migrate
```

This will create:
- `servers` table - Stores MCP server configurations
- `deployments` table - Tracks deployment status
- Indexes for performance
- Triggers for automatic timestamp updates

## Step 4: Verify Setup

Start the backend server:
```bash
cd backend
npm run dev
```

Check the health endpoint:
```bash
curl http://localhost:3000/health
```

You should see:
```json
{
  "status": "ok",
  "message": "MCP Server Manager API is running",
  "database": "connected"
}
```

## Database Schema

### Servers Table
- `id` (UUID) - Primary key
- `name` (VARCHAR) - Unique server name
- `description` (TEXT) - Optional description
- `server_type` (VARCHAR) - Type: stdio, sse, websocket, http
- `command` (TEXT) - Command to run
- `arguments` (JSONB) - Array of command arguments
- `environment_variables` (JSONB) - Array of env vars
- `created_at` (TIMESTAMP)
- `updated_at` (TIMESTAMP)

### Deployments Table
- `id` (UUID) - Primary key
- `server_id` (UUID) - Foreign key to servers
- `kubernetes_namespace` (VARCHAR) - K8s namespace
- `pod_name` (VARCHAR) - Kubernetes pod name
- `status` (VARCHAR) - created, deploying, running, stopped, failed, updating
- `deployed_at` (TIMESTAMP)
- `undeployed_at` (TIMESTAMP)
- `created_at` (TIMESTAMP)
- `updated_at` (TIMESTAMP)

## Troubleshooting

### Connection Error
- Verify PostgreSQL is running
- Check credentials in `.env`
- Ensure database `mcpmanager` exists
- Check firewall/port 5432 is accessible

### Migration Errors
- Make sure you're connected to the correct database
- Check if tables already exist (may need to drop and recreate)
- Verify PostgreSQL version supports `gen_random_uuid()` (PostgreSQL 13+)

### Common Issues

**Error: "password authentication failed"**
- Double-check your DB_PASSWORD in `.env`
- Verify username is correct

**Error: "database does not exist"**
- Create the database in pgAdmin first
- Or change DB_NAME in `.env` to an existing database

**Error: "relation already exists"**
- Tables already created - this is fine, migrations are idempotent

## Manual SQL (Optional)

If you prefer to run SQL manually in pgAdmin:

1. Open pgAdmin → Connect to database `mcpmanager`
2. Right-click database → **Query Tool**
3. Copy contents of `backend/src/db/migrations/001_create_tables.sql`
4. Paste and execute

This achieves the same result as running migrations.
