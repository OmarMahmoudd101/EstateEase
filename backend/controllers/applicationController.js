const { cleanText, readId } = require('../utils/validators');
const { getPropertyById } = require('../models/propertyModel');
const {
    createApplication,
    findPendingApplication,
    getTenantApplications,
    getLandlordApplications,
    getLandlordApplicationById,
    updateApplicationStatus,
    markPropertyRented
} = require('../models/applicationModel');
const { createNotification } = require('../models/notificationModel');

// A tenant applies for an available property
const applyForProperty = async (req, res) => {
    const propertyId = readId(req.body.propertyId);
    const message = cleanText(req.body.message);

    if (!propertyId) {
        return res.status(400).json({ message: 'Please choose a valid property' });
    }

    try {
        // 1. The property must exist and still be available
        const property = await getPropertyById(propertyId);
        if (!property) {
            return res.status(404).json({ message: 'Property not found' });
        }
        if (property.STATUS !== 'Available') {
            return res.status(400).json({ message: 'This property is no longer available' });
        }

        // 2. Only one pending application per tenant per property
        const existingApplication = await findPendingApplication(propertyId, req.user.id);
        if (existingApplication) {
            return res.status(409).json({ message: 'You have already applied for this property' });
        }

        // 3. Save it as Pending
        const applicationId = await createApplication(propertyId, req.user.id, message);

        // 4. Let the landlord know
        await createNotification(property.LANDLORD_ID, `New application for ${property.TITLE}`);

        return res.status(201).json({ message: 'Application sent', id: applicationId });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Something went wrong, please try again' });
    }
};

// A tenant's own applications and their status
const getMyApplications = async (req, res) => {
    try {
        const applications = await getTenantApplications(req.user.id);
        return res.status(200).json({ applications });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Something went wrong, please try again' });
    }
};

// Applications sent to the logged-in landlord's properties
const getReceivedApplications = async (req, res) => {
    try {
        const applications = await getLandlordApplications(req.user.id);
        return res.status(200).json({ applications });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Something went wrong, please try again' });
    }
};

// A landlord approves or rejects an application for one of their properties
const decideApplication = async (req, res) => {
    const applicationId = readId(req.params.id);
    const status = cleanText(req.body.status);

    if (!applicationId) {
        return res.status(400).json({ message: 'Invalid application ID' });
    }
    if (status !== 'Approved' && status !== 'Rejected') {
        return res.status(400).json({ message: 'Status must be Approved or Rejected' });
    }

    try {
        // 1. The application must be for one of this landlord's properties
        const application = await getLandlordApplicationById(applicationId, req.user.id);
        if (!application) {
            return res.status(404).json({ message: 'Application not found' });
        }

        // 2. It can only be decided once
        if (application.STATUS !== 'Pending') {
            return res.status(409).json({ message: 'This application has already been decided' });
        }

        // 3. Save the decision, and if approved, mark the property as rented
        await updateApplicationStatus(applicationId, status);
        if (status === 'Approved') {
            await markPropertyRented(application.PROPERTY_ID);
        }

        // 4. Let the tenant know, using the property's title so they know which one
        const property = await getPropertyById(application.PROPERTY_ID);
        await createNotification(application.TENANT_ID, `Your application for ${property.TITLE} was ${status.toLowerCase()}`);

        return res.status(200).json({ message: `Application ${status.toLowerCase()}` });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Something went wrong, please try again' });
    }
};

module.exports = {
    applyForProperty,
    getMyApplications,
    getReceivedApplications,
    decideApplication
};