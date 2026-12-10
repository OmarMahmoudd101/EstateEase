const express = require('express');
const {
    submitRequest,
    getMyRequests,
    getReceivedRequests,
    changeRequestStatus
} = require('../controllers/maintenanceController');
const { requireLogin, requireRole } = require('../middlewares/authMiddleware');

const maintenanceRouter = express.Router();

// Every maintenance route needs a logged-in user
maintenanceRouter.use(requireLogin);

// Tenants report problems and follow their requests
maintenanceRouter.post('/', requireRole('tenant'), submitRequest);
maintenanceRouter.get('/mine', requireRole('tenant'), getMyRequests);

// Landlords see requests for their properties and update them
maintenanceRouter.get('/received', requireRole('landlord'), getReceivedRequests);
maintenanceRouter.put('/:id', requireRole('landlord'), changeRequestStatus);

module.exports = maintenanceRouter;