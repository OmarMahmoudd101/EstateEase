const { db } = require('../config/db');

// Saves a notification for one user, they'll see it the next time their page checks
const createNotification = async (userId, message) => {
    await db.query(
        'INSERT INTO NOTIFICATIONS (USER_ID, MESSAGE) VALUES (?, ?)',
        [userId, message]
    );
};

// A user's notifications they haven't seen yet, newest first
const getUnreadNotifications = async (userId) => {
    const [rows] = await db.query(
        `SELECT ID, MESSAGE, CREATED_AT FROM NOTIFICATIONS
         WHERE USER_ID = ? AND IS_READ = FALSE
         ORDER BY CREATED_AT DESC`,
        [userId]
    );
    return rows;
};

// Marks all of a user's notifications as seen
const markNotificationsRead = async (userId) => {
    await db.query(
        'UPDATE NOTIFICATIONS SET IS_READ = TRUE WHERE USER_ID = ? AND IS_READ = FALSE',
        [userId]
    );
};

module.exports = {
    createNotification,
    getUnreadNotifications,
    markNotificationsRead
};