const { db } = require('../config/db');

// Saves one security event, like a login, a failed login or a logout
const logSecurityEvent = async (event, userId, email, ipAddress) => {
    await db.query(
        'INSERT INTO SECURITY_LOGS (EVENT, USER_ID, EMAIL, IP_ADDRESS) VALUES (?, ?, ?, ?)',
        [event, userId, email, ipAddress]
    );
};

module.exports = {
    logSecurityEvent
};