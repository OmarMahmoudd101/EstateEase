const { cleanText, readId } = require('../utils/validators');
const {
    findApprovedTenant,
    createRentRecord,
    findRentByDueDate,
    getLandlordRent,
    getTenantRent,
    markRentPaid
} = require('../models/rentModel');

// Checks the date is written as YYYY-MM-DD and is a real date
const isValidDate = (value) => {
    return /^\d{4}-\d{2}-\d{2}$/.test(value) && !isNaN(Date.parse(value));
};

// A landlord adds a rent payment that their tenant owes
const addRentRecord = async (req, res) => {
    const propertyId = readId(req.body.propertyId);
    const amount = Number(req.body.amount);
    const dueDate = cleanText(req.body.dueDate);

    if (!propertyId) {
        return res.status(400).json({ message: 'Please choose a valid property' });
    }
    if (!(amount > 0)) {
        return res.status(400).json({ message: 'Amount must be a number above 0' });
    }
    if (!isValidDate(dueDate)) {
        return res.status(400).json({ message: 'Due date must be a real date in the format YYYY-MM-DD' });
    }

    try {
        // The property must be this landlord's and have an approved tenant
        const tenant = await findApprovedTenant(propertyId, req.user.id);
        if (!tenant) {
            return res.status(404).json({ message: 'No approved tenant found for this property' });
        }

        // The same month can't be added twice for one property
        const existingRecord = await findRentByDueDate(propertyId, dueDate);
        if (existingRecord) {
            return res.status(409).json({ message: 'This property already has a rent record with that due date' });
        }

        const rentId = await createRentRecord(propertyId, tenant.TENANT_ID, amount, dueDate);
        return res.status(201).json({ message: 'Rent record added', id: rentId });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Something went wrong, please try again' });
    }
};

// All rent records for the logged-in landlord's properties
const getRentRecords = async (req, res) => {
    try {
        const records = await getLandlordRent(req.user.id);
        return res.status(200).json({ records });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Something went wrong, please try again' });
    }
};

// The logged-in tenant's own rent history
const getMyRent = async (req, res) => {
    try {
        const records = await getTenantRent(req.user.id);
        return res.status(200).json({ records });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Something went wrong, please try again' });
    }
};

// A landlord marks one of their rent records as paid
const payRent = async (req, res) => {
    const rentId = readId(req.params.id);
    if (!rentId) {
        return res.status(400).json({ message: 'Invalid rent record ID' });
    }

    try {
        const updated = await markRentPaid(rentId, req.user.id);
        if (!updated) {
            return res.status(404).json({ message: 'Rent record not found or already paid' });
        }
        return res.status(200).json({ message: 'Rent marked as paid' });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Something went wrong, please try again' });
    }
};

module.exports = {
    addRentRecord,
    getRentRecords,
    getMyRent,
    payRent
};