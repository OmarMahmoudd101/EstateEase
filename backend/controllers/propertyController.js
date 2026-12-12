const { cleanText, readId } = require('../utils/validators');
const {
    getAvailableProperties,
    getPropertyById,
    getLandlordProperties,
    createProperty,
    updateProperty,
    deleteProperty,
    findCurrentTenant,
    endTenancy
} = require('../models/propertyModel');
const { createNotification } = require('../models/notificationModel');

const propertyTypes = ['Apartment', 'House', 'Studio', 'Villa'];

// Settings for the cookies that remember recent searches and the last viewed property
const preferenceCookieOptions = {
    httpOnly: true,
    secure: true,
    sameSite: 'strict',
    maxAge: 30 * 24 * 60 * 60 * 1000
};

// Cleans the property form and returns an error message if something is wrong
const readPropertyForm = (body) => {
    const property = {
        title: cleanText(body.title),
        location: cleanText(body.location),
        type: cleanText(body.type),
        price: Number(body.price),
        description: cleanText(body.description),
        imageUrl: cleanText(body.imageUrl)
    };

    let formError = null;
    if (!property.title || !property.location) {
        formError = 'Title and location are required';
    } else if (!propertyTypes.includes(property.type)) {
        formError = 'Type must be Apartment, House, Studio or Villa';
    } else if (!(property.price > 0)) {
        formError = 'Price must be a number above 0';
    }

    return { property, formError };
};

// Reads the recent searches from the cookie, or an empty list if it's missing or broken
const readSearchHistory = (req) => {
    try {
        const history = JSON.parse(req.cookies.searchHistory || '[]');
        return Array.isArray(history) ? history.filter((item) => typeof item === 'string') : [];
    } catch (error) {
        return [];
    }
};

// Anyone can browse available properties, optionally searching by location
const listProperties = async (req, res) => {
    const location = cleanText(req.query.location);
    let searchHistory = readSearchHistory(req);

    try {
        // Puts the new search first, removes it if it was already there, and keeps the latest 3
        if (location) {
            const others = searchHistory.filter((item) => item.toLowerCase() !== location.toLowerCase());
            searchHistory = [location, ...others].slice(0, 3);
            res.cookie('searchHistory', JSON.stringify(searchHistory), preferenceCookieOptions);
        }

        const properties = await getAvailableProperties(location);
        return res.status(200).json({ searchHistory, properties });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Something went wrong, please try again' });
    }
};

// Shows one property and remembers it as the last one viewed
const getProperty = async (req, res) => {
    const id = readId(req.params.id);
    if (!id) {
        return res.status(400).json({ message: 'Invalid property ID' });
    }

    try {
        const property = await getPropertyById(id);
        if (!property) {
            return res.status(404).json({ message: 'Property not found' });
        }

        res.cookie('lastViewedProperty', String(id), preferenceCookieOptions);
        return res.status(200).json({ property });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Something went wrong, please try again' });
    }
};

// Shows the property this browser looked at most recently
const getLastViewedProperty = async (req, res) => {
    const id = readId(req.cookies.lastViewedProperty);
    if (!id) {
        return res.status(404).json({ message: 'No recently viewed property' });
    }

    try {
        const property = await getPropertyById(id);
        if (!property) {
            return res.status(404).json({ message: 'No recently viewed property' });
        }
        return res.status(200).json({ property });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Something went wrong, please try again' });
    }
};

// A landlord's own properties, for their dashboard
const getMyProperties = async (req, res) => {
    try {
        const properties = await getLandlordProperties(req.user.id);
        return res.status(200).json({ properties });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Something went wrong, please try again' });
    }
};

const addProperty = async (req, res) => {
    const { property, formError } = readPropertyForm(req.body);
    if (formError) {
        return res.status(400).json({ message: formError });
    }

    try {
        const propertyId = await createProperty(req.user.id, property);
        return res.status(201).json({ message: 'Property added', id: propertyId });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Something went wrong, please try again' });
    }
};

const editProperty = async (req, res) => {
    const id = readId(req.params.id);
    if (!id) {
        return res.status(400).json({ message: 'Invalid property ID' });
    }

    const { property, formError } = readPropertyForm(req.body);
    if (formError) {
        return res.status(400).json({ message: formError });
    }

    try {
        // Only changes the property if it belongs to the logged-in landlord
        const changed = await updateProperty(id, req.user.id, property);
        if (!changed) {
            return res.status(404).json({ message: 'Property not found' });
        }
        return res.status(200).json({ message: 'Property updated' });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Something went wrong, please try again' });
    }
};

const removeProperty = async (req, res) => {
    const id = readId(req.params.id);
    if (!id) {
        return res.status(400).json({ message: 'Invalid property ID' });
    }

    try {
        // Only deletes the property if it belongs to the logged-in landlord
        const deleted = await deleteProperty(id, req.user.id);
        if (!deleted) {
            return res.status(404).json({ message: 'Property not found' });
        }
        return res.status(200).json({ message: 'Property deleted' });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Something went wrong, please try again' });
    }
};

// A landlord ends the tenancy on one of their rented properties so it can be rented again
const endPropertyTenancy = async (req, res) => {
    const id = readId(req.params.id);
    if (!id) {
        return res.status(400).json({ message: 'Invalid property ID' });
    }

    try {
        // 1. The property must be this landlord's and currently rented
        const property = await getPropertyById(id);
        if (!property || property.LANDLORD_ID !== req.user.id) {
            return res.status(404).json({ message: 'Property not found' });
        }
        if (property.STATUS !== 'Rented') {
            return res.status(400).json({ message: 'This property is not rented' });
        }

        // 2. Find the tenant before ending, so they can be told
        const tenant = await findCurrentTenant(id);
        await endTenancy(id);
        if (tenant) {
            await createNotification(tenant.TENANT_ID, `Your tenancy at ${property.TITLE} has ended`);
        }

        return res.status(200).json({ message: 'Tenancy ended, the property is available again' });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Something went wrong, please try again' });
    }
};

module.exports = {
    listProperties,
    getProperty,
    getLastViewedProperty,
    getMyProperties,
    addProperty,
    editProperty,
    removeProperty,
    endPropertyTenancy
};