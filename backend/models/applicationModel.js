const { db } = require('../config/db');

// Saves a new application with the status Pending and returns its ID
const createApplication = async (propertyId, tenantId, message) => {
    const [result] = await db.query(
        `INSERT INTO APPLICATIONS (PROPERTY_ID, TENANT_ID, MESSAGE)
         VALUES (?, ?, ?)`,
        [propertyId, tenantId, message]
    );
    return result.insertId;
};

// Checks whether this tenant already has a pending application for this property
const findPendingApplication = async (propertyId, tenantId) => {
    const [rows] = await db.query(
        `SELECT * FROM APPLICATIONS
         WHERE PROPERTY_ID = ? AND TENANT_ID = ? AND STATUS = 'Pending'`,
        [propertyId, tenantId]
    );
    return rows[0];
};

// A tenant's applications, with the property details
const getTenantApplications = async (tenantId) => {
    const [rows] = await db.query(
        `SELECT A.*, P.TITLE, P.LOCATION, P.PRICE
         FROM APPLICATIONS A
         JOIN PROPERTIES P ON A.PROPERTY_ID = P.ID
         WHERE A.TENANT_ID = ?
         ORDER BY A.CREATED_AT DESC`,
        [tenantId]
    );
    return rows;
};

// Applications sent to one landlord's properties, with the tenant's name and email
const getLandlordApplications = async (landlordId) => {
    const [rows] = await db.query(
        `SELECT A.*, P.TITLE, U.FULL_NAME AS TENANT_NAME, U.EMAIL AS TENANT_EMAIL
         FROM APPLICATIONS A
         JOIN PROPERTIES P ON A.PROPERTY_ID = P.ID
         JOIN USERS U ON A.TENANT_ID = U.ID
         WHERE P.LANDLORD_ID = ?
         ORDER BY A.CREATED_AT DESC`,
        [landlordId]
    );
    return rows;
};

// Finds one application, but only if it's for a property this landlord owns
const getLandlordApplicationById = async (applicationId, landlordId) => {
    const [rows] = await db.query(
        `SELECT A.*
         FROM APPLICATIONS A
         JOIN PROPERTIES P ON A.PROPERTY_ID = P.ID
         WHERE A.ID = ? AND P.LANDLORD_ID = ?`,
        [applicationId, landlordId]
    );
    return rows[0];
};

// Sets an application to Approved or Rejected
const updateApplicationStatus = async (applicationId, status) => {
    await db.query(
        'UPDATE APPLICATIONS SET STATUS = ? WHERE ID = ?',
        [status, applicationId]
    );
};

// Once a property is rented, it's no longer available and other pending applications are rejected
const markPropertyRented = async (propertyId) => {
    await db.query(
        `UPDATE PROPERTIES SET STATUS = 'Rented' WHERE ID = ?`,
        [propertyId]
    );
    await db.query(
        `UPDATE APPLICATIONS SET STATUS = 'Rejected'
         WHERE PROPERTY_ID = ? AND STATUS = 'Pending'`,
        [propertyId]
    );
};

module.exports = {
    createApplication,
    findPendingApplication,
    getTenantApplications,
    getLandlordApplications,
    getLandlordApplicationById,
    updateApplicationStatus,
    markPropertyRented
};