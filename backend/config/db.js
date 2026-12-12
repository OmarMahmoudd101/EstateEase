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
    // Return dates as plain text like 2026-11-01 instead of converting them to JavaScript dates
    dateStrings: true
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

// Properties listed by landlords
const createPropertiesTable = `
    CREATE TABLE IF NOT EXISTS PROPERTIES (
        ID INT AUTO_INCREMENT PRIMARY KEY,
        LANDLORD_ID INT NOT NULL,
        TITLE VARCHAR(255) NOT NULL,
        LOCATION VARCHAR(255) NOT NULL,
        PROPERTY_TYPE ENUM('Apartment', 'House', 'Studio', 'Villa') NOT NULL,
        PRICE DECIMAL(10, 2) NOT NULL,
        DESCRIPTION TEXT,
        IMAGE_URL VARCHAR(500),
        STATUS ENUM('Available', 'Rented') NOT NULL DEFAULT 'Available',
        CREATED_AT TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (LANDLORD_ID) REFERENCES USERS(ID) ON DELETE CASCADE
    )
`;

// A tenant asking to rent a property
const createApplicationsTable=`
    CREATE TABLE IF NOT EXISTS APPLICATIONS (
        ID INT AUTO_INCREMENT PRIMARY KEY,
        PROPERTY_ID INT NOT NULL,
        TENANT_ID INT NOT NULL,
        MESSAGE TEXT,
        STATUS ENUM('Pending', 'Approved', 'Rejected', 'Ended') NOT NULL DEFAULT 'Pending',
        CREATED_AT TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (PROPERTY_ID) REFERENCES PROPERTIES(ID) ON DELETE CASCADE,
        FOREIGN KEY (TENANT_ID) REFERENCES USERS(ID) ON DELETE CASCADE
    )
`;

// One row per rent payment the tenant owes
const createRentRecordsTable = `
    CREATE TABLE IF NOT EXISTS RENT_RECORDS (
        ID INT AUTO_INCREMENT PRIMARY KEY,
        PROPERTY_ID INT NOT NULL,
        TENANT_ID INT NOT NULL,
        AMOUNT DECIMAL(10,2) NOT NULL,
        DUE_DATE DATE NOT NULL,
        PAID_DATE DATE NULL,
        STATUS ENUM('Pending', 'Paid') NOT NULL DEFAULT 'Pending',
        FOREIGN KEY (PROPERTY_ID) REFERENCES PROPERTIES(ID) ON DELETE CASCADE,
        FOREIGN KEY (TENANT_ID) REFERENCES USERS(ID) ON DELETE CASCADE
    )
`;

// Repair requests sent by tenants
const createMaintenanceTable = `
    CREATE TABLE IF NOT EXISTS MAINTENANCE_REQUESTS (
        ID INT AUTO_INCREMENT PRIMARY KEY,
        PROPERTY_ID INT NOT NULL,
        TENANT_ID INT NOT NULL,
        TITLE VARCHAR(150) NOT NULL,
        DESCRIPTION TEXT NOT NULL,
        STATUS ENUM('Pending', 'In Progress', 'Resolved') NOT NULL DEFAULT 'Pending',
        CREATED_AT TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (PROPERTY_ID) REFERENCES PROPERTIES(ID) ON DELETE CASCADE,
        FOREIGN KEY (TENANT_ID) REFERENCES USERS(ID) ON DELETE CASCADE
    )
`;

// A record of every listing an admin removes
const createAdminLogsTable = `
    CREATE TABLE IF NOT EXISTS ADMIN_LOGS (
        ID INT AUTO_INCREMENT PRIMARY KEY,
        ADMIN_ID INT NOT NULL,
        ACTION VARCHAR(100) NOT NULL,
        PROPERTY_ID INT,
        PROPERTY_TITLE VARCHAR(255),
        REASON VARCHAR(255) NOT NULL,
        CREATED_AT TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (ADMIN_ID) REFERENCES USERS(ID)
    )
`;

// Active login sessions, one row per login, deleted on logout
const createSessionsTable = `
    CREATE TABLE IF NOT EXISTS SESSIONS (
        ID VARCHAR(36) PRIMARY KEY,
        USER_ID INT NOT NULL,
        EXPIRES_AT DATETIME NOT NULL,
        CREATED_AT TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (USER_ID) REFERENCES USERS(ID) ON DELETE CASCADE
    )
`;

// Security events like logins, failed logins and logouts
const createSecurityLogsTable = `
    CREATE TABLE IF NOT EXISTS SECURITY_LOGS (
        ID INT AUTO_INCREMENT PRIMARY KEY,
        USER_ID INT NULL,
        EVENT VARCHAR(50) NOT NULL,
        EMAIL VARCHAR(255),
        IP_ADDRESS VARCHAR(45),
        CREATED_AT TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (USER_ID) REFERENCES USERS(ID) ON DELETE SET NULL
    )
`;

// Notifications waiting for a user, like "Your application was approved".
// The browser asks for unread ones every few seconds
const createNotificationsTable = `
    CREATE TABLE IF NOT EXISTS NOTIFICATIONS (
        ID INT AUTO_INCREMENT PRIMARY KEY,
        USER_ID INT NOT NULL,
        MESSAGE VARCHAR(500) NOT NULL,
        IS_READ BOOLEAN DEFAULT FALSE,
        CREATED_AT TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (USER_ID) REFERENCES USERS(ID) ON DELETE CASCADE
    )
`;
module.exports = {
    db,
    createUsersTable,
    createPropertiesTable,
    createApplicationsTable,
    createRentRecordsTable,
    createMaintenanceTable,
    createAdminLogsTable,
    createSessionsTable,
    createSecurityLogsTable,
    createNotificationsTable
};