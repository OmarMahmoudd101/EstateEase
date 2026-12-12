const express = require('express');
const cookieParser = require('cookie-parser');
const cors = require('cors');
const { generalLimiter } = require('./middlewares/rateLimiter');
const authRouter = require('./routes/authRoutes');
const propertyRouter = require('./routes/propertyRoutes');
const applicationRouter = require('./routes/applicationRoutes');
const rentRouter = require('./routes/rentRoutes');
const maintenanceRouter = require('./routes/maintenanceRoutes');
const adminRouter = require('./routes/adminRoutes');
const notificationRouter = require('./routes/notificationRoutes');
const countdownRouter = require('./routes/countdownRoutes');

const app = express();

// Read JSON sent by the frontend and put it in req.body
app.use(express.json());

// Read cookies sent by the browser and put them in req.cookies
app.use(cookieParser());

// Only our frontend is allowed to call this API, and it may send its login cookie
app.use(cors({
    origin: 'https://127.0.0.1:5500',
    credentials: true
}));

// Limit how many requests one IP can send, before any route runs
app.use(generalLimiter);

// Signup, login and logout
app.use('/auth', authRouter);
// Property listings
app.use('/properties', propertyRouter);
// Rental applications
app.use('/applications', applicationRouter);
// Rent tracking
app.use('/rent', rentRouter);
// Maintenance requests
app.use('/maintenance', maintenanceRouter); 
// Admin tools
app.use('/admin', adminRouter);
// Notifications for the logged-in user
app.use('/notifications', notificationRouter);
// Countdown to the Avengers: Doomsday release in Egypt
app.use('/countdown', countdownRouter);

module.exports = {
    app
};