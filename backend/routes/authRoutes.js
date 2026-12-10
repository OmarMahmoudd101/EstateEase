const express = require('express');
const {
    registerUser,
    loginUser,
    logoutUser,
    getMe
} = require('../controllers/authController');
const { loginLimiter } = require('../middlewares/rateLimiter');
const { requireLogin } = require('../middlewares/authMiddleware');

const authRouter = express.Router();

// Create a new landlord or tenant account
authRouter.post('/register', registerUser);

// Log in, with a limit on failed attempts
authRouter.post('/login', loginLimiter, loginUser);

// Log out and end the session
authRouter.post('/logout', requireLogin, logoutUser);

// Who is currently logged in
authRouter.get('/me', requireLogin, getMe);

module.exports = authRouter;