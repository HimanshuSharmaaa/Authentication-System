const jwt = require('jsonwebtoken');
const config = require('../config/config');
const userModel = require('../model/userSchema.model');

const validateAdmin = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) return res.status(401).json({ success: false, message: 'Authorization token not found.' });

        const token = authHeader.split(' ')[1];
        const decoded = jwt.verify(token, config.jwt_access_token_secret);
        if (!decoded) return res.status(401).json({ success: false, message: 'Invalid or Expired Token.' });

        const user = await userModel.findById(decoded.id);
        if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
        if (user.role !== 'admin') return res.status(403).json({ success: false, message: 'Admin access only.' });

        req.user = user;
        next();
    } catch (error) {
        console.log('Error in isAdmin middleware:', error);

        if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError' || error.name === 'NotBeforeError') return res.status(401).json({ success: false, message: 'Invalid or expired token.' });
        return res.status(500).json({ success: false, message: 'Internal Server Error.' });
    }
};

module.exports = validateAdmin;