const express = require('express');
const {
    listUsers,
    deleteUser,
    listAllProperties,
    removeListing,
    viewAdminLogs,
    viewSecurityLogs
} = require('../controllers/adminController');
const { requireLogin, requireRole } = require('../middlewares/authMiddleware');

const adminRouter = express.Router();

// Every admin route needs a logged-in admin
adminRouter.use(requireLogin, requireRole('admin'));

adminRouter.get('/users', listUsers);
adminRouter.delete('/users/:id', deleteUser);
adminRouter.get('/properties', listAllProperties);
adminRouter.delete('/properties/:id', removeListing);
adminRouter.get('/logs', viewAdminLogs);
adminRouter.get('/security-logs', viewSecurityLogs);

module.exports = adminRouter;