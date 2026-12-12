const dotenv = require('dotenv');
dotenv.config();

const https = require('https');
const fs = require('fs');
const path = require('path');
const { app } = require('./index');
const {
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
} = require('./config/db');

const { createAdminIfMissing } = require('./utils/createAdmin');


async function startServer() {
    try {
        // Check the database is reachable before accepting any requests
        await db.query('SELECT 1');
        console.log('Connected to the database.');
        
        // Create the tables if they don't exist yet
        await db.query(createUsersTable);
        await db.query(createPropertiesTable);
        await db.query(createApplicationsTable);
        await db.query(createRentRecordsTable);
        await db.query(createMaintenanceTable);
        await db.query(createAdminLogsTable);
        await db.query(createSessionsTable);
        await db.query(createSecurityLogsTable);
        await db.query(createNotificationsTable);
        console.log('All tables ready.');

         // Make sure there is an admin account
        await createAdminIfMissing();

        // The self-signed certificate and its private key, made with openssl
        const httpsOptions = {
            key: fs.readFileSync(path.join(__dirname, 'certs', 'key.pem')),
            cert: fs.readFileSync(path.join(__dirname, 'certs', 'cert.pem'))
        };

        https.createServer(httpsOptions, app).listen(process.env.PORT, process.env.HOSTNAME, () => {
            console.log(`Server running at https://${process.env.HOSTNAME}:${process.env.PORT}`);
        });
    } catch (error) {
        console.error('Server failed to start:', error.message);
        process.exitCode = 1;
    }
}

startServer();