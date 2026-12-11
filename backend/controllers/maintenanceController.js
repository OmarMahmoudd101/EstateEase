const { cleanText, readId } = require('../utils/validators');
const {
    isRentingProperty,
    createRequest,
    getTenantRequests,
    getLandlordRequests,
    updateRequestStatus,
    getRequestById
} = require('../models/maintenanceModel');
const { createNotification } = require('../models/notificationModel');

const allowedStatuses = ['Pending', 'In Progress', 'Resolved'];

// A tenant reports a problem with the property they rent
const submitRequest = async (req, res) => {
    const propertyId = readId(req.body.propertyId);
    const title = cleanText(req.body.title);
    const description = cleanText(req.body.description);

    if (!propertyId) {
        return res.status(400).json({ message: 'Please choose a valid property' });
    }
    if (!title || !description) {
        return res.status(400).json({ message: 'Title and description are required' });
    }

    try {
        // Only the tenant renting this property can report problems with it
        const renting = await isRentingProperty(propertyId, req.user.id);
        if (!renting) {
            return res.status(403).json({ message: 'You can only report problems for a property you rent' });
        }

        const requestId = await createRequest(propertyId, req.user.id, title, description);
        return res.status(201).json({ message: 'Request sent', id: requestId });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Something went wrong, please try again' });
    }
};

// The logged-in tenant's own requests
const getMyRequests = async (req, res) => {
    try {
        const requests = await getTenantRequests(req.user.id);
        return res.status(200).json({ requests });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Something went wrong, please try again' });
    }
};

// Requests for the logged-in landlord's properties
const getReceivedRequests = async (req, res) => {
    try {
        const requests = await getLandlordRequests(req.user.id);
        return res.status(200).json({ requests });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Something went wrong, please try again' });
    }
};

// A landlord updates the status of a request for one of their properties
const changeRequestStatus = async (req, res) => {
    const requestId = readId(req.params.id);
    const status = cleanText(req.body.status);

    if (!requestId) {
        return res.status(400).json({ message: 'Invalid request ID' });
    }
    if (!allowedStatuses.includes(status)) {
        return res.status(400).json({ message: 'Status must be Pending, In Progress or Resolved' });
    }

    try {
        const updated = await updateRequestStatus(requestId, req.user.id, status);
        if (!updated) {
            return res.status(404).json({ message: 'Request not found' });
        }

        // Let the tenant know, using the request's title so they know which one
        const request = await getRequestById(requestId);
        await createNotification(request.TENANT_ID, `Your maintenance request "${request.TITLE}" is now ${status}`);

        return res.status(200).json({ message: 'Status updated' });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Something went wrong, please try again' });
    }
};

module.exports = {
    submitRequest,
    getMyRequests,
    getReceivedRequests,
    changeRequestStatus
};