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

module.exports = {
    db
};