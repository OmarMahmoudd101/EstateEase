const jwt = require('jsonwebtoken');

// Makes a signed login token holding the user's ID, role and session ID
const createToken = (id, role, sessionId) => {
    return jwt.sign(
        { id, role, sessionId },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN }
    );
};

module.exports = {
    createToken
};