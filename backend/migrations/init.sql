-- Initial setup script
-- Run automatically by Docker on first start

-- Create extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Note: Full schema is applied by TypeORM migrations
-- This is just for initial setup

-- Create a cron job for data cleanup (if pg_cron available)
-- SELECT cron.schedule('cleanup-expired-data', '0 2 * * *', 'SELECT cleanup_expired_data()');
