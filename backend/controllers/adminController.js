const { cleanText, readId } = require('../utils/validators');
const { getPropertyById } = require('../models/propertyModel');
const { findUserById } = require('../models/userModel');
const {
    getAllUsers,
    deleteUserById,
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

// The admin deletes a landlord or tenant account, and the deletion is logged with a reason
const deleteUser = async (req, res) => {
    const userId = readId(req.params.id);
    const reason = cleanText(req.body.reason);

    if (!userId) {
        return res.status(400).json({ message: 'Invalid user ID' });
    }
    if (!reason) {
        return res.status(400).json({ message: 'Please give a reason for deleting this user' });
    }
    if (userId === req.user.id) {
        return res.status(400).json({ message: 'You cannot delete your own account' });
    }

    try {
        // 1. Get the user first, so their name and email can be kept in the log after they're gone
        const user = await findUserById(userId);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        if (user.ROLE === 'admin') {
            return res.status(403).json({ message: 'Admin accounts cannot be deleted' });
        }

        // 2. Delete them and record who did it and why
        await deleteUserById(userId);
        await addAdminLog(req.user.id, 'DELETE_USER', null, `${user.FULL_NAME} (${user.EMAIL})`, reason);

        return res.status(200).json({ message: 'User deleted' });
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
    deleteUser,
    listAllProperties,
    removeListing,
    viewAdminLogs,
    viewSecurityLogs
};