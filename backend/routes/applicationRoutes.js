const express = require('express');
const {
    applyForProperty,
    getMyApplications,
    getReceivedApplications,
    decideApplication
} = require('../controllers/applicationController');
const { requireLogin, requireRole } = require('../middlewares/authMiddleware');

const applicationRouter = express.Router();

// Every application route needs a logged-in user
applicationRouter.use(requireLogin);

// Tenants apply and follow their applications
applicationRouter.post('/', requireRole('tenant'), applyForProperty);
applicationRouter.get('/mine', requireRole('tenant'), getMyApplications);

// Landlords see and decide on applications for their properties
applicationRouter.get('/received', requireRole('landlord'), getReceivedApplications);
applicationRouter.put('/:id', requireRole('landlord'), decideApplication);

module.exports = applicationRouter;