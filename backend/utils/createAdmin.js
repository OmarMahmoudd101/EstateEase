const bcrypt = require('bcrypt');
const { findUserByEmail, createUser } = require('../models/userModel');

// Makes sure the admin account from .env exists, creating it the first time the server starts
const createAdminIfMissing = async () => {
    const email = (process.env.ADMIN_EMAIL || '').toLowerCase();
    const password = process.env.ADMIN_PASSWORD;

    if (!email || !password) {
        console.log('No admin details in .env, so no admin account was created.');
        return;
    }

    const existingAdmin = await findUserByEmail(email);
    if (existingAdmin) {
        return;
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    await createUser(process.env.ADMIN_NAME || 'Admin', email, hashedPassword, 'admin');
    console.log('Admin account created.');
};

module.exports = {
    createAdminIfMissing
};