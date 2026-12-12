const { db } = require('../config/db');

// Every account, without passwords, newest first
const getAllUsers = async () => {
    const [rows] = await db.query(
        `SELECT ID, FULL_NAME, EMAIL, ROLE, CREATED_AT
         FROM USERS
         ORDER BY CREATED_AT DESC`
    );
    return rows;
};

// Deletes a user who isn't an admin. Their properties, applications, rent and requests go with them
const deleteUserById = async (userId) => {
    const [result] = await db.query(
        `DELETE FROM USERS WHERE ID = ? AND ROLE != 'admin'`,
        [userId]
    );
    return result.affectedRows;
};

// Every property, available or rented, with the landlord's name
const getAllProperties = async () => {
    const [rows] = await db.query(
        `SELECT P.*, U.FULL_NAME AS LANDLORD_NAME
         FROM PROPERTIES P
         JOIN USERS U ON P.LANDLORD_ID = U.ID
         ORDER BY P.CREATED_AT DESC`
    );
    return rows;
};

// Removes any property, no matter who owns it (admin only)
const removePropertyById = async (propertyId) => {
    const [result] = await db.query(
        'DELETE FROM PROPERTIES WHERE ID = ?',
        [propertyId]
    );
    return result.affectedRows;
};

// Records an admin action, what it was done to (a listing or a user) and why
const addAdminLog = async (adminId, action, propertyId, targetName, reason) => {
    await db.query(
        `INSERT INTO ADMIN_LOGS (ADMIN_ID, ACTION, PROPERTY_ID, PROPERTY_TITLE, REASON)
         VALUES (?, ?, ?, ?, ?)`,
        [adminId, action, propertyId, targetName, reason]
    );
};

// The admin log, newest first, with the admin's name
const getAdminLogs = async () => {
    const [rows] = await db.query(
        `SELECT L.*, U.FULL_NAME AS ADMIN_NAME
         FROM ADMIN_LOGS L
         JOIN USERS U ON L.ADMIN_ID = U.ID
         ORDER BY L.CREATED_AT DESC`
    );
    return rows;
};

// The latest 100 security events, newest first. Events saved without an email
// (like logout) use the email of the user they belong to
const getSecurityLogs = async () => {
    const [rows] = await db.query(
        `SELECT S.ID, S.EVENT, S.IP_ADDRESS, S.CREATED_AT,
            COALESCE(S.EMAIL, U.EMAIL) AS EMAIL
         FROM SECURITY_LOGS S
         LEFT JOIN USERS U ON S.USER_ID = U.ID
         ORDER BY S.CREATED_AT DESC
         LIMIT 100`
    );
    return rows;
};

module.exports = {
    getAllUsers,
    deleteUserById,
    getAllProperties,
    removePropertyById,
    addAdminLog,
    getAdminLogs,
    getSecurityLogs
};