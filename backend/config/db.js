const mysql = require('mysql2/promise');
const dotenv = require('dotenv');
dotenv.config();

//Connection pool to the EstateEase database
const db = mysql.createPool({
    host: "localhost",
    port: 3306,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
});

// Every account in the system: landlords, tenants and the admin
const createUsersTable = `
    CREATE TABLE IF NOT EXISTS USERS (
        ID INT AUTO_INCREMENT PRIMARY KEY,
        FULL_NAME VARCHAR(100) NOT NULL,
        EMAIL VARCHAR(255) NOT NULL UNIQUE,
        PASSWORD VARCHAR(255) NOT NULL,
        ROLE ENUM('landlord', 'tenant', 'admin') NOT NULL DEFAULT 'tenant',
        CREATED_AT TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
`;

module.exports = {
    db,
    createUsersTable
};