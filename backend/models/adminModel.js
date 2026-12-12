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

// Records an admin action so there's a history of who removed what and why
const addAdminLog = async (adminId, action, propertyId, propertyTitle, reason) => {
    await db.query(
        `INSERT INTO ADMIN_LOGS (ADMIN_ID, ACTION, PROPERTY_ID, PROPERTY_TITLE, REASON)
         VALUES (?, ?, ?, ?, ?)`,
        [adminId, action, propertyId, propertyTitle, reason]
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
    getAllProperties,
    removePropertyById,
    addAdminLog,
    getAdminLogs,
    getSecurityLogs
};