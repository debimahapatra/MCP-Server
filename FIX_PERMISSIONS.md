# Fix PostgreSQL Permissions Error

## Problem
Error: `permission denied for schema public`

The user `postgres` doesn't have permission to create tables in the `public` schema (rare, but can happen).

## Solution: Grant Permissions

### Option 1: Using pgAdmin Query Tool (Recommended)

1. **Connect to PostgreSQL** in pgAdmin:
   - User: `postgres`
   - Database: `mcpmanager`
   - Connect

2. **Open Query Tool**:
   - Right-click on `mcpmanager` database → **Query Tool**

3. **Run this SQL**:
   ```sql
   -- Grant usage on schema public
   GRANT USAGE ON SCHEMA public TO postgres;
   
   -- Grant create privileges on schema public
   GRANT CREATE ON SCHEMA public TO postgres;
   
   -- Grant all privileges on all tables in public schema
   ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO postgres;
   
   -- Grant all privileges on all sequences in public schema
   ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO postgres;
   
   -- Grant execute on all functions in public schema
   ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT EXECUTE ON FUNCTIONS TO postgres;
   ```

4. **Click Execute** (F5 or play button)

**Note**: The `postgres` superuser usually has all permissions by default, but running this ensures proper setup.

## After Fixing Permissions

1. **Restart your backend server**:
   ```bash
   cd backend
   npm run dev
   ```

2. **The migrations should now run successfully**

3. **Verify tables were created**:
   - In pgAdmin, expand `mcpmanager` → `Schemas` → `public` → `Tables`
   - You should see `servers` and `deployments` tables

## Current Configuration

Your `.env` file uses:
```env
DB_USER=postgres
DB_PASSWORD=@satyam12345A
DB_NAME=mcpmanager
```

The `postgres` superuser should have all necessary permissions.
