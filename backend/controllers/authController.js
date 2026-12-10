const bcrypt = require('bcrypt');
const {
    cleanText,
    cleanEmail,
    isValidEmail,
    isStrongPassword,
    findMissingField
} = require('../utils/validators');
const { createToken } = require('../utils/createToken');
const {
    findUserByEmail,
    findUserById,
    createUser,
    updateUserName,
    getPasswordHash,
    updatePassword
} = require('../models/userModel');
const { createSession, deleteSession } = require('../models/sessionModel');
const { logSecurityEvent } = require('../models/securityLogModel');
const { getFingerprint } = require('../utils/fingerprint');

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
        await logSecurityEvent('SIGNUP', userId, email, req.ip);

        // 7. Log them in straight away with a new session
        const sessionId = await createSession(userId);
        const token = createToken(userId, role, sessionId, getFingerprint(req));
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
            await logSecurityEvent('LOGIN_FAILED', null, email, req.ip);
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        // 3. Compare the typed password with the stored hash
        const passwordMatches = await bcrypt.compare(password, user.PASSWORD);
        if (!passwordMatches) {
            await logSecurityEvent('LOGIN_FAILED', user.ID, email, req.ip);
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        // 4. Start a new session and give them a login token for it
        const sessionId = await createSession(user.ID);
        const token = createToken(user.ID, user.ROLE, sessionId, getFingerprint(req));
        res.cookie('jwt', token, cookieOptions);
        await logSecurityEvent('LOGIN_SUCCESS', user.ID, email, req.ip);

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

const logoutUser = async (req, res) => {
    try {
        // End the session in the database so this token stops working straight away
        await deleteSession(req.user.sessionId);
        await logSecurityEvent('LOGOUT', req.user.id, null, req.ip);

        res.clearCookie('jwt', cookieOptions);
        return res.status(200).json({ message: 'Logged out' });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Something went wrong, please try again' });
    }
};

// Tells the frontend who is logged in, so pages can show the right name and menu
const getMe = async (req, res) => {
    try {
        const user = await findUserById(req.user.id);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        return res.status(200).json({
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

// Lets a logged-in user change their name
const updateName = async (req, res) => {
    const fullName = cleanText(req.body.fullName);

    if (!fullName) {
        return res.status(400).json({ message: 'Please enter your name' });
    }

    try {
        await updateUserName(req.user.id, fullName);
        return res.status(200).json({ message: 'Name updated', fullName });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Something went wrong, please try again' });
    }
};

// Lets a logged-in user change their password, after confirming the current one
const changePassword = async (req, res) => {
    const currentPassword = req.body.currentPassword;
    const newPassword = req.body.newPassword;

    // 1. Both passwords are needed, and the new one must be strong
    if (!currentPassword || !newPassword) {
        return res.status(400).json({ message: 'Please enter your current and new password' });
    }
    if (!isStrongPassword(newPassword)) {
        return res.status(400).json({
            message: 'Password must be at least 8 characters with an uppercase letter, a lowercase letter, a number and a symbol'
        });
    }

    try {
        // 2. Check the current password is right
        const user = await getPasswordHash(req.user.id);
        const passwordMatches = await bcrypt.compare(currentPassword, user.PASSWORD);
        if (!passwordMatches) {
            await logSecurityEvent('PASSWORD_CHANGE_FAILED', req.user.id, null, req.ip);
            return res.status(401).json({ message: 'Your current password is incorrect' });
        }

        // 3. Hash and save the new one
        const hashedPassword = await bcrypt.hash(newPassword, 12);
        await updatePassword(req.user.id, hashedPassword);
        await logSecurityEvent('PASSWORD_CHANGED', req.user.id, null, req.ip);

        return res.status(200).json({ message: 'Password changed' });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Something went wrong, please try again' });
    }
};

module.exports = {
    registerUser,
    loginUser,
    logoutUser,
    getMe,
    updateName,
    changePassword
};