const mysql = require("mysql2");

require("dotenv").config();

// A pool reconnects by itself, which a hosted (serverless) app needs
const db = mysql.createPool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    connectionLimit: 5,
    // Set DB_SSL=true for cloud databases that require a secure connection.
    // DB_CA is only needed if the provider gives you its own CA certificate.
    ssl: process.env.DB_SSL === "true"
        ? { ca: process.env.DB_CA || undefined }
        : undefined
});

db.query("SELECT 1", (err) => {
    if (err) {
        console.error("Database connection failed:", err.message);
        return;
    }

    console.log("MySQL Database Connected Successfully!");
});

module.exports = db;
