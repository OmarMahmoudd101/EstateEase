const express = require('express');
const { registerUser, loginUser } = require('../controllers/authController');
const { loginLimiter } = require('../middlewares/rateLimiter');

const authRouter = express.Router();

// Create a new landlord or tenant account
authRouter.post('/register', registerUser);

// Log in, with a limit on failed attempts
authRouter.post('/login', loginLimiter, loginUser);

module.exports = authRouter;