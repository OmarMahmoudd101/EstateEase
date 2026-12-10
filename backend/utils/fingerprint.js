const crypto = require('crypto');

// Builds a fingerprint from the browser, machine and site a request comes from
const getFingerprint = (req) => {
    const browser = req.get('user-agent') || '';
    const machine = req.ip || '';
    const site = req.get('origin') || '';

    return crypto
        .createHash('sha256')
        .update(`${browser}|${machine}|${site}`)
        .digest('hex');
};

module.exports = {
    getFingerprint
};