import { readFileSync } from 'fs';
import { join } from 'path';
import { query } from './connection';

/**
 * Run database migrations
 * This will execute SQL files in the migrations directory
 */
export const runMigrations = async () => {
  try {
    console.log('🔄 Running database migrations...');
    
    // Read and execute the create tables migration
    const migrationPath = join(__dirname, 'migrations', '001_create_tables.sql');
    const migrationSQL = readFileSync(migrationPath, 'utf-8');
    
    // Execute the migration
    await query(migrationSQL);
    
    console.log('✅ Database migrations completed successfully');
  } catch (error) {
    console.error('❌ Migration failed:', error);
    throw error;
  }
};

// Run migrations if this file is executed directly
if (require.main === module) {
  runMigrations()
    .then(() => {
      console.log('Migrations completed');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Migration error:', error);
      process.exit(1);
    });
}
