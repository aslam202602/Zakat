const { Client } = require('pg');

async function createDb() {
    const client = new Client({
        connectionString: "postgresql://postgres:2505@localhost:5432/postgres",
    });

    await client.connect();

    try {
        console.log("Creating database zakat...");
        await client.query('CREATE DATABASE zakat');
        console.log("Database created successfully!");
    } catch (error) {
        if (error.code === '42P04') {
            console.log("Database zakat already exists.");
        } else {
            console.error("Failed to create database:", error);
        }
    } finally {
        await client.end();
    }
}

createDb();
