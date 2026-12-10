const jwt = require('jsonwebtoken');

// Makes a signed login token holding the user's ID, role, session and browser fingerprint
const createToken = (id, role, sessionId, fingerprint) => {
    return jwt.sign(
        { id, role, sessionId, fingerprint },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN }
    );
};

module.exports = {
    createToken
};