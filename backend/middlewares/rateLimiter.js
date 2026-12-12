const rateLimit = require('express-rate-limit');

// After 5 failed logins from the same IP, block login for 15 minutes to stop password guessing
const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    skipSuccessfulRequests: true,
    message: { message: 'Too many failed login attempts, please try again in 15 minutes' }
});

// Limits every request from one IP to 300 a minute, so one machine can't flood the server
const generalLimiter = rateLimit({
    windowMs: 60 * 1000,
    limit: 300,
    message: { message: 'Too many requests, please slow down and try again in a minute' }
});

module.exports = {
    loginLimiter,
    generalLimiter
};