const jwt = require('jsonwebtoken');
const { findActiveSession } = require('../models/sessionModel');
const { getFingerprint } = require('../utils/fingerprint');
const { logSecurityEvent } = require('../models/securityLogModel');

// Only lets the request through if the token is valid and its session is still active
const requireLogin = async (req, res, next) => {
    const token = req.cookies.jwt;

    if (!token) {
        return res.status(401).json({ message: 'Please log in first' });
    }

    try {
        // Checks the signature and expiry, then reads what's inside
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // The session must still exist in the database, logging out deletes it
        const session = await findActiveSession(decoded.sessionId);
        if (!session) {
            return res.status(401).json({ message: 'Your session has ended, please log in again' });
        }

        // The token only works from the same browser, machine and site that logged in
        if (decoded.fingerprint !== getFingerprint(req)) {
            await logSecurityEvent('TOKEN_REJECTED', decoded.id, null, req.ip);
            return res.status(401).json({ message: 'This login cannot be used from here, please log in again' });
        }

        req.user = {
            id: decoded.id,
            role: decoded.role,
            sessionId: decoded.sessionId
        };
        next();
    } catch (error) {
        return res.status(401).json({ message: 'Your session has expired, please log in again' });
    }
};

// Only lets through users with the given role, e.g. requireRole('landlord')
const requireRole = (role) => {
    return (req, res, next) => {
        if (req.user.role !== role) {
            return res.status(403).json({ message: 'You do not have permission to do this' });
        }
        next();
    };
};

module.exports = {
    requireLogin,
    requireRole
};