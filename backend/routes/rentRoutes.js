const express = require('express');
const {
    addRentRecord,
    getRentRecords,
    getMyRent,
    payRent
} = require('../controllers/rentController');
const { requireLogin, requireRole } = require('../middlewares/authMiddleware');

const rentRouter = express.Router();

// Every rent route needs a logged-in user
rentRouter.use(requireLogin);

// Landlords add rent, see all rent for their properties and mark it paid
rentRouter.post('/', requireRole('landlord'), addRentRecord);
rentRouter.get('/', requireRole('landlord'), getRentRecords);
rentRouter.put('/:id/pay', requireRole('landlord'), payRent);

// Tenants see their own rent history
rentRouter.get('/mine', requireRole('tenant'), getMyRent);

module.exports = rentRouter;