const { cleanText, readId } = require('../utils/validators');
const { getPropertyById } = require('../models/propertyModel');
const {
    getAllUsers,
    getAllProperties,
    removePropertyById,
    addAdminLog,
    getAdminLogs,
    getSecurityLogs
} = require('../models/adminModel');

const listUsers = async (req, res) => {
    try {
        const users = await getAllUsers();
        return res.status(200).json({ users });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Something went wrong, please try again' });
    }
};

const listAllProperties = async (req, res) => {
    try {
        const properties = await getAllProperties();
        return res.status(200).json({ properties });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Something went wrong, please try again' });
    }
};

// The admin removes a bad listing, and the removal is logged with a reason
const removeListing = async (req, res) => {
    const propertyId = readId(req.params.id);
    const reason = cleanText(req.body.reason);

    if (!propertyId) {
        return res.status(400).json({ message: 'Invalid property ID' });
    }
    if (!reason) {
        return res.status(400).json({ message: 'Please give a reason for removing this listing' });
    }

    try {
        // 1. Get the property first, so its title can be kept in the log after it's deleted
        const property = await getPropertyById(propertyId);
        if (!property) {
            return res.status(404).json({ message: 'Property not found' });
        }

        // 2. Remove it and record who did it and why
        await removePropertyById(propertyId);
        await addAdminLog(req.user.id, 'REMOVE_LISTING', propertyId, property.TITLE, reason);

        return res.status(200).json({ message: 'Listing removed' });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Something went wrong, please try again' });
    }
};

const viewAdminLogs = async (req, res) => {
    try {
        const logs = await getAdminLogs();
        return res.status(200).json({ logs });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Something went wrong, please try again' });
    }
};

const viewSecurityLogs = async (req, res) => {
    try {
        const logs = await getSecurityLogs();
        return res.status(200).json({ logs });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Something went wrong, please try again' });
    }
};

module.exports = {
    listUsers,
    listAllProperties,
    removeListing,
    viewAdminLogs,
    viewSecurityLogs
};