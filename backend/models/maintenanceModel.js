const { db } = require('../config/db');

// Checks this tenant is actually renting this property (has an approved application for it)
const isRentingProperty = async (propertyId, tenantId) => {
    const [rows] = await db.query(
        `SELECT ID FROM APPLICATIONS
         WHERE PROPERTY_ID = ? AND TENANT_ID = ? AND STATUS = 'Approved'`,
        [propertyId, tenantId]
    );
    return rows.length > 0;
};

// Saves a new repair request with the status Pending
const createRequest = async (propertyId, tenantId, title, description) => {
    const [result] = await db.query(
        `INSERT INTO MAINTENANCE_REQUESTS (PROPERTY_ID, TENANT_ID, TITLE, DESCRIPTION)
         VALUES (?, ?, ?, ?)`,
        [propertyId, tenantId, title, description]
    );
    return result.insertId;
};

// A tenant's own requests, newest first
const getTenantRequests = async (tenantId) => {
    const [rows] = await db.query(
        `SELECT M.*, P.TITLE AS PROPERTY_TITLE
         FROM MAINTENANCE_REQUESTS M
         JOIN PROPERTIES P ON M.PROPERTY_ID = P.ID
         WHERE M.TENANT_ID = ?
         ORDER BY M.CREATED_AT DESC`,
        [tenantId]
    );
    return rows;
};

// Requests for a landlord's properties, with the tenant's name
const getLandlordRequests = async (landlordId) => {
    const [rows] = await db.query(
        `SELECT M.*, P.TITLE AS PROPERTY_TITLE, U.FULL_NAME AS TENANT_NAME
         FROM MAINTENANCE_REQUESTS M
         JOIN PROPERTIES P ON M.PROPERTY_ID = P.ID
         JOIN USERS U ON M.TENANT_ID = U.ID
         WHERE P.LANDLORD_ID = ?
         ORDER BY M.CREATED_AT DESC`,
        [landlordId]
    );
    return rows;
};

// Changes a request's status, but only if it's for this landlord's property
const updateRequestStatus = async (requestId, landlordId, status) => {
    const [result] = await db.query(
        `UPDATE MAINTENANCE_REQUESTS M
         JOIN PROPERTIES P ON M.PROPERTY_ID = P.ID
         SET M.STATUS = ?
         WHERE M.ID = ? AND P.LANDLORD_ID = ?`,
        [status, requestId, landlordId]
    );
    return result.affectedRows;
};

// One request's tenant and title, used to tell the tenant when the status changes
const getRequestById = async (requestId) => {
    const [rows] = await db.query(
        'SELECT TENANT_ID, TITLE FROM MAINTENANCE_REQUESTS WHERE ID = ?',
        [requestId]
    );
    return rows[0];
};

module.exports = {
    isRentingProperty,
    createRequest,
    getTenantRequests,
    getLandlordRequests,
    updateRequestStatus,
    getRequestById
};