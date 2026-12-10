const crypto = require('crypto');
const { db } = require('../config/db');

// Starts a new session for a user and returns its random ID
const createSession = async (userId) => {
    const sessionId = crypto.randomUUID();
    await db.query(
        'INSERT INTO SESSIONS (ID, USER_ID, EXPIRES_AT) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 1 HOUR))',
        [sessionId, userId]
    );
    return sessionId;
};

// Finds a session, but only if it hasn't expired yet
const findActiveSession = async (sessionId) => {
    const [rows] = await db.query(
        'SELECT * FROM SESSIONS WHERE ID = ? AND EXPIRES_AT > NOW()',
        [sessionId]
    );
    return rows[0];
};

// Ends a session, used at logout
const deleteSession = async (sessionId) => {
    await db.query(
        'DELETE FROM SESSIONS WHERE ID = ?',
        [sessionId]
    );
};

module.exports = {
    createSession,
    findActiveSession,
    deleteSession
};