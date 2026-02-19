-- Grant permissions to postgres user on public schema
-- Run this SQL in pgAdmin Query Tool BEFORE running migrations
-- Note: postgres superuser usually has all permissions, but this ensures proper setup

-- Grant usage on schema public
GRANT USAGE ON SCHEMA public TO postgres;

-- Grant create privileges on schema public
GRANT CREATE ON SCHEMA public TO postgres;

-- Grant all privileges on all tables in public schema (for future tables)
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO postgres;

-- Grant all privileges on all sequences in public schema (for UUID generation)
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO postgres;

-- Grant execute on all functions in public schema
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT EXECUTE ON FUNCTIONS TO postgres;
