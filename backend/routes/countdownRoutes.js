const express = require('express');
const { getCountdown } = require('../controllers/countdownController');

const countdownRouter = express.Router();

// Anyone can see the countdown, no login needed
countdownRouter.get('/', getCountdown);

module.exports = countdownRouter;