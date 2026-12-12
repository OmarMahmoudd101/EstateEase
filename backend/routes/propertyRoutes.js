const express = require('express');
const {
    listProperties,
    getProperty,
    getLastViewedProperty,
    getMyProperties,
    addProperty,
    editProperty,
    removeProperty,
    endPropertyTenancy
} = require('../controllers/propertyController');
const { requireLogin, requireRole } = require('../middlewares/authMiddleware');

const propertyRouter = express.Router();

// Anyone can browse and search
propertyRouter.get('/', listProperties);
propertyRouter.get('/last-viewed', getLastViewedProperty);

// Landlords manage their own properties
propertyRouter.get('/mine', requireLogin, requireRole('landlord'), getMyProperties);
propertyRouter.post('/', requireLogin, requireRole('landlord'), addProperty);
propertyRouter.put('/:id', requireLogin, requireRole('landlord'), editProperty);
propertyRouter.put('/:id/end-tenancy', requireLogin, requireRole('landlord'), endPropertyTenancy);
propertyRouter.delete('/:id', requireLogin, requireRole('landlord'), removeProperty);

// One property's details
propertyRouter.get('/:id', getProperty);

module.exports = propertyRouter;