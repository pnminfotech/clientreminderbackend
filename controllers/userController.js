const User = require('../models/User');
const jwt = require('jsonwebtoken');





require('dotenv').config(); // Make sure .env file is loaded


// Generate JWT token
const generateToken = (id) => {
    if (!process.env.JWT_SECRET) {
        const error = new Error('JWT_SECRET is not configured');
        error.code = 'JWT_CONFIG_MISSING';
        throw error;
    }
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: '30d',
    });
};

// Register a new user
// exports.registerUser = async (req, res) => {
//     const { username, email, password } = req.body;

//     try {
//         const userExists = await User.findOne({ email });
//         if (userExists) {
//             return res.status(400).json({ message: 'User already exists' });
//         }

//         const user = await User.create({ username, email, password });
//         res.status(201).json({
//             _id: user._id,
//             username: user.username,
//             email: user.email,
//             token: generateToken(user._id),
//         });
//     } catch (error) {
//         console.error('Error registering user:', error);  // Log the exact error
//         res.status(500).json({ message: 'Server Error' });
//     }
// };
exports.registerUser = async (req, res) => {
    const username = req.body.username?.trim();
    const email = req.body.email?.trim().toLowerCase();
    const { password } = req.body;

    try {
        if (!username || !email || !password) {
            return res.status(400).json({ error: 'Username, email, and password are required.' });
        }
        const userExists = await User.findOne({ email });
        if (userExists) {
            // Return 400 status with a clear error message
            return res.status(400).json({ message: 'User already exists' });
        }

        const user = await User.create({ username, email, password });
        res.status(201).json({
            _id: user._id,
            username: user.username,
            email: user.email,
            token: generateToken(user._id),
        });
    } catch (error) {
        console.error('Error registering user:', error);
        if (error.code === 'JWT_CONFIG_MISSING') {
            return res.status(503).json({ error: 'Login service is not configured. Set JWT_SECRET on the server.' });
        }
        res.status(500).json({ error: 'Unable to register user.' });
    }
};


// Login a user
exports.authUser = async (req, res) => {
    const email = req.body.email?.trim().toLowerCase();
    const { password } = req.body;

    try {
        if (!email || !password) {
            return res.status(400).json({ error: 'Email and password are required.' });
        }
        const user = await User.findOne({ email });
        if (user && (await user.matchPassword(password))) {
            res.json({
                _id: user._id,
                username: user.username,
                email: user.email,
                token: generateToken(user._id),
            });
        } else {
            res.status(401).json({ error: 'Invalid email or password' });
        }
    } catch (error) {
        console.error('Error authenticating user:', error);  // Log the exact error
        if (error.code === 'JWT_CONFIG_MISSING') {
            return res.status(503).json({ error: 'Login service is not configured. Set JWT_SECRET on the server.' });
        }
        res.status(500).json({ error: 'Unable to log in.' });
    }
};
