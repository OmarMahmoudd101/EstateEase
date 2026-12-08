const dotenv = require('dotenv');
dotenv.config();

const { app } = require('./index');
const { db, createUsersTable } = require('./config/db');

async function startServer() {
    try {
        // Check the database is reachable before accepting any requests
        await db.query('SELECT 1');
        console.log('Connected to the database.');
        
        // Create the tables if they don't exist yet
        await db.query(createUsersTable);
        console.log('USERS table ready.');

        app.listen(process.env.PORT, process.env.HOSTNAME, () => {
            console.log(`Server running at http://${process.env.HOSTNAME}:${process.env.PORT}`);
        });
    } catch (error) {
        console.error('Server failed to start:', error.message);
        process.exitCode = 1;
    }
}

startServer();