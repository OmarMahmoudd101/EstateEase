const express = require('express');
const { getMyNotifications, markAllRead } = require('../controllers/notificationController');
const { requireLogin } = require('../middlewares/authMiddleware');

const notificationRouter = express.Router();

// Any logged-in user, whatever their role, has their own notifications
notificationRouter.use(requireLogin);

notificationRouter.get('/', getMyNotifications);
notificationRouter.put('/read', markAllRead);

module.exports = notificationRouter;