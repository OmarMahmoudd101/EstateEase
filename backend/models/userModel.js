const { db } = require('../config/db');

// Finds one user by email, used at login and to stop duplicate accounts
const findUserByEmail = async (email) => {
    const [rows] = await db.query(
        'SELECT * FROM USERS WHERE EMAIL = ?',
        [email]
    );
    return rows[0];
};

// Finds one user by ID, leaving the password out
const findUserById = async (id) => {
    const [rows] = await db.query(
        'SELECT ID, FULL_NAME, EMAIL, ROLE, CREATED_AT FROM USERS WHERE ID = ?',
        [id]
    );
    return rows[0];
};

// Saves a new user and returns the ID MySQL gave them
const createUser = async (fullName, email, hashedPassword, role) => {
    const [result] = await db.query(
        'INSERT INTO USERS (FULL_NAME, EMAIL, PASSWORD, ROLE) VALUES (?, ?, ?, ?)',
        [fullName, email, hashedPassword, role]
    );
    return result.insertId;
};

// Changes a user's name
const updateUserName = async (id, fullName) => {
    await db.query(
        'UPDATE USERS SET FULL_NAME = ? WHERE ID = ?',
        [fullName, id]
    );
};

// Gets the stored password hash, used to check the current password before changing it
const getPasswordHash = async (id) => {
    const [rows] = await db.query(
        'SELECT PASSWORD FROM USERS WHERE ID = ?',
        [id]
    );
    return rows[0];
};

// Saves a new password hash
const updatePassword = async (id, hashedPassword) => {
    await db.query(
        'UPDATE USERS SET PASSWORD = ? WHERE ID = ?',
        [hashedPassword, id]
    );
};

module.exports = {
    findUserByEmail,
    findUserById,
    createUser,
    updateUserName,
    getPasswordHash,
    updatePassword
};