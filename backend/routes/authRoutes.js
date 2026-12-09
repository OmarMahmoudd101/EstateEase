const express = require('express');
const { registerUser } = require('../controllers/authController');

const authRouter = express.Router();

// Create a new landlord or tenant account
authRouter.post('/register', registerUser);

module.exports = authRouter;