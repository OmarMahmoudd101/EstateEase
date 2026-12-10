// Trims spaces and returns '' if the value isn't text
const cleanText = (value) => {
    if (typeof value !== 'string') return '';
    return value.trim();
};

// Emails aren't case sensitive, so we always store and compare them in lowercase
const cleanEmail = (value) => {
    return cleanText(value).toLowerCase();
};

// Basic email format check
const isValidEmail = (email) => {
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailPattern.test(email);
};

// At least 8 characters, with an uppercase letter, a lowercase letter, a number and a symbol
const isStrongPassword = (password) => {
    if (typeof password !== 'string') return false;
    const passwordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/;
    return passwordPattern.test(password);
};

// Returns the name of the first empty field, or null if everything is filled in
const findMissingField = (fields) => {
    for (const name in fields) {
        if (!fields[name]) return name;
    }
    return null;
};

// Turns an ID from the URL into a positive whole number, or null if it isn't one
const readId = (value) => {
    const id = Number(value);
    if (!Number.isInteger(id) || id <= 0) return null;
    return id;
};

module.exports = {
    cleanText,
    cleanEmail,
    isValidEmail,
    isStrongPassword,
    findMissingField,
    readId
};