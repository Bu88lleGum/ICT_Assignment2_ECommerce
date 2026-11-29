const { Pool } = require('pg');

// Local classroom defaults. Environment variables can override them.
const pool = new Pool({
    host: process.env.PGHOST || 'localhost',
    port: Number(process.env.PGPORT || 5432),
    user: process.env.PGUSER || 'postgres',
    password: process.env.PGPASSWORD || 'postgres',
    database: process.env.PGDATABASE || 'ecommerce'
});

pool.on('error', (err) => console.error('Database connection error:', err.message));
module.exports = pool;
