const rateLimit = require('express-rate-limit');

// After 5 failed logins from the same IP, block login for 15 minutes to stop password guessing
const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    skipSuccessfulRequests: true,
    message: { message: 'Too many failed login attempts, please try again in 15 minutes' }
});

module.exports = {
    loginLimiter
};