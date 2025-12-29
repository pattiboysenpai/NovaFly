const { Pool } = require('pg');
require('dotenv').config();

// Parse DATABASE_URL or use individual variables
let poolConfig;

if (process.env.DATABASE_URL) {
  // Use connection string
  poolConfig = {
    connectionString: process.env.DATABASE_URL,
    ssl: {
      rejectUnauthorized: false
    }
  };
} else {
  // Fallback to individual variables
  poolConfig = {
    host: process.env.DB_HOST,
    port: process.env.DB_PORT || 5432,
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    ssl: {
      rejectUnauthorized: false
    }
  };
}

// Create PostgreSQL connection pool with Transaction Pooler settings
const pool = new Pool({
  ...poolConfig,
  max: 1,                          // CHANGED: Transaction pooler works best with 1
  min: 0,                          // ADDED: Don't maintain idle connections
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 30000,  // CHANGED: Increased from 2000 to 30000
  query_timeout: 60000,            // ADDED: 60 second query timeout
  allowExitOnIdle: true            // ADDED: Allow pool to exit when idle
});

pool.on('connect', () => {
  console.log('✅ Connected to Supabase PostgreSQL database');
});

pool.on('error', (err) => {
  console.error('❌ Unexpected error on idle client', err);
  // Don't exit immediately, let the app handle it
});

const query = async (text, params) => {
  const start = Date.now();
  try {
    const res = await pool.query(text, params);
    const duration = Date.now() - start;
    console.log('Executed query', { text: text.substring(0, 50), duration, rows: res.rowCount });
    return res;
  } catch (error) {
    console.error('Query error:', error.message);
    throw error;
  }
};

const getClient = async () => {
  const client = await pool.connect();
  const query = client.query.bind(client);
  const release = client.release.bind(client);
  
  const timeout = setTimeout(() => {
    console.error('A client has been checked out for more than 5 seconds!');
  }, 10000); // Increased timeout
  
  client.release = () => {
    clearTimeout(timeout);
    return release();
  };
  
  return client;
};

module.exports = {
  pool,
  query,
  getClient
};