const {
    getUnreadNotifications,
    markNotificationsRead
} = require('../models/notificationModel');

// The logged-in user's unread notifications, the page asks for these every few seconds
const getMyNotifications = async (req, res) => {
    try {
        const notifications = await getUnreadNotifications(req.user.id);
        return res.status(200).json({ notifications });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Something went wrong, please try again' });
    }
};

// Marks all of the logged-in user's notifications as read
const markAllRead = async (req, res) => {
    try {
        await markNotificationsRead(req.user.id);
        return res.status(200).json({ message: 'Notifications marked as read' });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Something went wrong, please try again' });
    }
};

module.exports = {
    getMyNotifications,
    markAllRead
};