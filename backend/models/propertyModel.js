const { db } = require('../config/db');

// Lists available properties, newest first, filtered by location if one is given
const getAvailableProperties = async (location) => {
    const search = `%${location || ''}%`;
    const [rows] = await db.query(
        `SELECT P.*, U.FULL_NAME AS LANDLORD_NAME
         FROM PROPERTIES P
         JOIN USERS U ON P.LANDLORD_ID = U.ID
         WHERE P.STATUS = 'Available' AND P.LOCATION LIKE ?
         ORDER BY P.CREATED_AT DESC`,
        [search]
    );
    return rows;
};

// Finds one property with its landlord's name
const getPropertyById = async (id) => {
    const [rows] = await db.query(
        `SELECT P.*, U.FULL_NAME AS LANDLORD_NAME
         FROM PROPERTIES P
         JOIN USERS U ON P.LANDLORD_ID = U.ID
         WHERE P.ID = ?`,
        [id]
    );
    return rows[0];
};

// All properties belonging to one landlord, available or rented
const getLandlordProperties = async (landlordId) => {
    const [rows] = await db.query(
        `SELECT * FROM PROPERTIES
         WHERE LANDLORD_ID = ?
         ORDER BY CREATED_AT DESC`,
        [landlordId]
    );
    return rows;
};

// Saves a new property and returns its ID
const createProperty = async (landlordId, property) => {
    const [result] = await db.query(
        `INSERT INTO PROPERTIES (LANDLORD_ID, TITLE, LOCATION, PROPERTY_TYPE, PRICE, DESCRIPTION, IMAGE_URL)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [landlordId, property.title, property.location, property.type, property.price, property.description, property.imageUrl]
    );
    return result.insertId;
};

// Updates a property, but only if it belongs to this landlord
const updateProperty = async (id, landlordId, property) => {
    const [result] = await db.query(
        `UPDATE PROPERTIES
         SET TITLE = ?, LOCATION = ?, PROPERTY_TYPE = ?, PRICE = ?, DESCRIPTION = ?, IMAGE_URL = ?
         WHERE ID = ? AND LANDLORD_ID = ?`,
        [property.title, property.location, property.type, property.price, property.description, property.imageUrl, id, landlordId]
    );
    return result.affectedRows;
};

// Deletes a property, but only if it belongs to this landlord
const deleteProperty = async (id, landlordId) => {
    const [result] = await db.query(
        `DELETE FROM PROPERTIES
         WHERE ID = ? AND LANDLORD_ID = ?`,
        [id, landlordId]
    );
    return result.affectedRows;
};

// The tenant currently renting a property, from their approved application
const findCurrentTenant = async (propertyId) => {
    const [rows] = await db.query(
        `SELECT TENANT_ID FROM APPLICATIONS
         WHERE PROPERTY_ID = ? AND STATUS = 'Approved'`,
        [propertyId]
    );
    return rows[0];
};

// Makes a rented property available again and marks the tenant's application as Ended
const endTenancy = async (propertyId) => {
    await db.query(
        `UPDATE PROPERTIES SET STATUS = 'Available' WHERE ID = ?`,
        [propertyId]
    );
    await db.query(
        `UPDATE APPLICATIONS SET STATUS = 'Ended'
         WHERE PROPERTY_ID = ? AND STATUS = 'Approved'`,
        [propertyId]
    );
};

module.exports = {
    getAvailableProperties,
    getPropertyById,
    getLandlordProperties,
    createProperty,
    updateProperty,
    deleteProperty,
    findCurrentTenant,
    endTenancy
};