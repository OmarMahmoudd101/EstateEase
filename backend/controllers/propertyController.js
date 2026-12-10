const { cleanText } = require('../utils/validators');
const {
    getAvailableProperties,
    getPropertyById,
    getLandlordProperties,
    createProperty,
    updateProperty,
    deleteProperty
} = require('../models/propertyModel');

const propertyTypes = ['Apartment', 'House', 'Studio', 'Villa'];

// Settings for the cookies that remember the last search and the last viewed property
const preferenceCookieOptions = {
    httpOnly: true,
    secure: false,
    sameSite: 'strict',
    maxAge: 30 * 24 * 60 * 60 * 1000
};

// Turns an ID from the URL into a positive whole number, or null if it isn't one
const readId = (value) => {
    const id = Number(value);
    if (!Number.isInteger(id) || id <= 0) return null;
    return id;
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

// Anyone can browse available properties, optionally searching by location
const listProperties = async (req, res) => {
    const location = cleanText(req.query.location);

    try {
        // Remember the search so the page can fill it in next time
        if (location) {
            res.cookie('lastSearch', location, preferenceCookieOptions);
        }

        const properties = await getAvailableProperties(location);
        return res.status(200).json({
            lastSearch: req.cookies.lastSearch || '',
            properties
        });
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

module.exports = {
    listProperties,
    getProperty,
    getLastViewedProperty,
    getMyProperties,
    addProperty,
    editProperty,
    removeProperty
};