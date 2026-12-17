const config = require('../config/config');
const jwt = require('jsonwebtoken');

const validateToken = async (req, res, next) => {
    try {
        const token = await req.headers.authorization?.split(' ')[1];
        if (!token) return res.status(404).json({ success: false, message: 'Token not found in request.' });

        const decoded = jwt.verify(token, config.jwt_access_token_secret);
        req.id = decoded.id;
        next();
    } catch (error) {
        console.log('Error in token middleware', error);
        return res.status(500).json({ success: false, message: 'Internal Server error.', error });
    }
};

module.exports = validateToken;