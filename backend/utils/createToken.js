const jwt = require('jsonwebtoken');

// Makes a signed login token holding the user's ID and role
const createToken = (id, role) => {
    return jwt.sign(
        { id, role },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN }
    );
};

module.exports = {
    createToken
};  