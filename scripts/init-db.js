const { Pool } = require('pg');

const pool = new Pool({
    connectionString: process.env.POSTGRES_URL,
});

async function initDb() {
    const client = await pool.connect();
    console.log("Connected to database...");
    try {
        console.log("Running migrations...");
        await client.query(`
      CREATE TABLE IF NOT EXISTS donees (
        id SERIAL PRIMARY KEY,
        family_id VARCHAR(100),
        cnic VARCHAR(50) UNIQUE NOT NULL,
        donee_name VARCHAR(100) NOT NULL,
        father_name VARCHAR(100),
        address TEXT,
        status VARCHAR(50) DEFAULT 'Active',
        amount DECIMAL(10, 2) NOT NULL
      );

      CREATE TABLE IF NOT EXISTS payments (
        id SERIAL PRIMARY KEY,
        donee_id INTEGER REFERENCES donees(id),
        amount_paid DECIMAL(10, 2) NOT NULL,
        payment_date DATE NOT NULL
      );
    `);
        console.log("Database tables created successfully!");
    } catch (error) {
        console.error("Database initialization failed:", error);
    } finally {
        client.release();
        process.exit(0);
    }
}

initDb();
