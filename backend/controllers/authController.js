const bcrypt = require('bcrypt');
const {
    cleanText,
    cleanEmail,
    isValidEmail,
    isStrongPassword,
    findMissingField
} = require('../utils/validators');
const { createToken } = require('../utils/createToken');
const { findUserByEmail, createUser } = require('../models/userModel');

// Settings for the login cookie, used at signup, login and logout
const cookieOptions = {
    httpOnly: true,
    secure: false,
    sameSite: 'strict',
    maxAge: 60 * 60 * 1000
};

const registerUser = async (req, res) => {
    const fullName = cleanText(req.body.fullName);
    const email = cleanEmail(req.body.email);
    const password = req.body.password;
    const role = cleanText(req.body.role);

    // 1. Every field must be filled in
    const missingField = findMissingField({ fullName, email, password, role });
    if (missingField) {
        return res.status(400).json({ message: `${missingField} is required` });
    }

    // 2. Check the email looks real
    if (!isValidEmail(email)) {
        return res.status(400).json({ message: 'Please enter a valid email address' });
    }

    // 3. Check the password is strong enough
    if (!isStrongPassword(password)) {
        return res.status(400).json({
            message: 'Password must be at least 8 characters with an uppercase letter, a lowercase letter, a number and a symbol'
        });
    }

    // 4. People can only sign up as a landlord or a tenant, never as an admin
    if (role !== 'landlord' && role !== 'tenant') {
        return res.status(400).json({ message: 'Role must be landlord or tenant' });
    }

    try {
        // 5. Only one account per email
        const existingUser = await findUserByEmail(email);
        if (existingUser) {
            return res.status(409).json({ message: 'An account with this email already exists' });
        }

        // 6. Hash the password, then save the user
        const hashedPassword = await bcrypt.hash(password, 12);
        const userId = await createUser(fullName, email, hashedPassword, role);

        // 7. Log them in straight away
        const token = createToken(userId, role);
        res.cookie('jwt', token, cookieOptions);

        return res.status(201).json({
            message: 'Account created',
            user: { id: userId, fullName, email, role }
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Something went wrong, please try again' });
    }
};

const loginUser = async (req, res) => {
    const email = cleanEmail(req.body.email);
    const password = req.body.password;

    // 1. Both fields are needed
    if (!email || !password) {
        return res.status(400).json({ message: 'Please enter your email and password' });
    }

    try {
        // 2. Look for the account
        const user = await findUserByEmail(email);
        if (!user) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        // 3. Compare the typed password with the stored hash
        const passwordMatches = await bcrypt.compare(password, user.PASSWORD);
        if (!passwordMatches) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        // 4. Give them a fresh login token
        const token = createToken(user.ID, user.ROLE);
        res.cookie('jwt', token, cookieOptions);

        return res.status(200).json({
            message: 'Logged in',
            user: {
                id: user.ID,
                fullName: user.FULL_NAME,
                email: user.EMAIL,
                role: user.ROLE
            }
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Something went wrong, please try again' });
    }
};

module.exports = {
    registerUser,
    loginUser
};