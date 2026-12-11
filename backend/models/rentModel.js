const { db } = require('../config/db');

// Finds the tenant renting a property, but only if the property belongs to this landlord
const findApprovedTenant = async (propertyId, landlordId) => {
    const [rows] = await db.query(
        `SELECT A.TENANT_ID
         FROM APPLICATIONS A
         JOIN PROPERTIES P ON A.PROPERTY_ID = P.ID
         WHERE A.PROPERTY_ID = ? AND P.LANDLORD_ID = ? AND A.STATUS = 'Approved'`,
        [propertyId, landlordId]
    );
    return rows[0];
};

// Saves one rent payment that the tenant owes
const createRentRecord = async (propertyId, tenantId, amount, dueDate) => {
    const [result] = await db.query(
        `INSERT INTO RENT_RECORDS (PROPERTY_ID, TENANT_ID, AMOUNT, DUE_DATE)
         VALUES (?, ?, ?, ?)`,
        [propertyId, tenantId, amount, dueDate]
    );
    return result.insertId;
};

// Looks for a rent record for this property with this due date, so the same month can't be added twice
const findRentByDueDate = async (propertyId, dueDate) => {
    const [rows] = await db.query(
        'SELECT ID FROM RENT_RECORDS WHERE PROPERTY_ID = ? AND DUE_DATE = ?',
        [propertyId, dueDate]
    );
    return rows[0];
};

// Every rent record for a landlord's properties, newest due date first.
// Unpaid records past their due date are shown as Overdue.
const getLandlordRent = async (landlordId) => {
    const [rows] = await db.query(
        `SELECT R.*, P.TITLE, U.FULL_NAME AS TENANT_NAME,
            CASE
                WHEN R.STATUS = 'Pending' AND R.DUE_DATE < CURDATE() THEN 'Overdue'
                ELSE R.STATUS
            END AS CURRENT_STATUS
         FROM RENT_RECORDS R
         JOIN PROPERTIES P ON R.PROPERTY_ID = P.ID
         JOIN USERS U ON R.TENANT_ID = U.ID
         WHERE P.LANDLORD_ID = ?
         ORDER BY R.DUE_DATE DESC`,
        [landlordId]
    );
    return rows;
};

// A tenant's own rent history, with Overdue worked out the same way
const getTenantRent = async (tenantId) => {
    const [rows] = await db.query(
        `SELECT R.*, P.TITLE,
            CASE
                WHEN R.STATUS = 'Pending' AND R.DUE_DATE < CURDATE() THEN 'Overdue'
                ELSE R.STATUS
            END AS CURRENT_STATUS
         FROM RENT_RECORDS R
         JOIN PROPERTIES P ON R.PROPERTY_ID = P.ID
         WHERE R.TENANT_ID = ?
         ORDER BY R.DUE_DATE DESC`,
        [tenantId]
    );
    return rows;
};

// Marks a rent record as paid today, but only if it's for this landlord's property and still unpaid
const markRentPaid = async (rentId, landlordId) => {
    const [result] = await db.query(
        `UPDATE RENT_RECORDS R
         JOIN PROPERTIES P ON R.PROPERTY_ID = P.ID
         SET R.STATUS = 'Paid', R.PAID_DATE = CURDATE()
         WHERE R.ID = ? AND P.LANDLORD_ID = ? AND R.STATUS = 'Pending'`,
        [rentId, landlordId]
    );
    return result.affectedRows;
};

module.exports = {
    findApprovedTenant,
    createRentRecord,
    findRentByDueDate,
    getLandlordRent,
    getTenantRent,
    markRentPaid
};