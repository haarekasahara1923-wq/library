const { Client } = require('pg');
require('dotenv').config();

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  console.error("❌ Error: DATABASE_URL environment variable is missing in .env");
  process.exit(1);
}

const client = new Client({
  connectionString: connectionString,
  ssl: {
    rejectUnauthorized: false // Neon requires SSL
  }
});

async function setupDatabase() {
  try {
    console.log("🔄 Connecting to Neon PostgreSQL...");
    await client.connect();
    console.log("✅ Connected successfully!");

    // Create Bookings Table
    console.log("🔄 Creating 'bookings' table...");
    await client.query(`
      CREATE TABLE IF NOT EXISTS bookings (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        phone VARCHAR(20) NOT NULL,
        exam VARCHAR(100) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log("✅ 'bookings' table is ready!");

    // Create Messages Table
    console.log("🔄 Creating 'messages' table...");
    await client.query(`
      CREATE TABLE IF NOT EXISTS messages (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        phone VARCHAR(20),
        email VARCHAR(100),
        subject VARCHAR(200),
        message TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    
    // Ensure phone column exists in messages in case the table was already created
    await client.query(`
      ALTER TABLE messages ADD COLUMN IF NOT EXISTS phone VARCHAR(20);
    `);
    console.log("✅ 'messages' table is ready!");

  } catch (error) {
    console.error("❌ Database setup failed:", error);
  } finally {
    await client.end();
    console.log("ℹ️ Connection closed.");
  }
}

setupDatabase();
