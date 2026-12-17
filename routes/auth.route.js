const express = require('express');
const authRoute = express.Router();
const validateToken = require('../middleware/isToken.middleware');
const validateAdmin = require('../middleware/isAdmin.middleware');
const { body } = require('express-validator');
const { register, login, logout, resendOtp, verifyEmail, logoutAll, getAllUsers, getUser, deleteUser, refreshToken } = require('../controller/auth.controller');

authRoute.post('/register', [
    body('name', 'name is required field').isLength({ min: 3 }),
    body('email', 'email is required field').isEmail(),
    body('password', 'password is required field').isLength({ min: 6 }),
], register);

authRoute.post('/login', [
    body('email', 'email is required field').isEmail(),
    body('password', 'password is required field').isLength({ min: 6 })
], login);

authRoute.get('/getUser', validateToken, getUser);
authRoute.get('/getAllUsers', validateAdmin, getAllUsers);
authRoute.delete('/deleteUser', validateToken, deleteUser);
authRoute.post('/refreshToken', refreshToken);
authRoute.get('/logout', logout);
authRoute.get('/logoutAll', logoutAll);

authRoute.post('/resendOtp', [
    body('email', 'Email is required Field').isEmail()
], resendOtp);

authRoute.post('/verifyEmail', [
    body('email', 'email is required field').isEmail(),
    body('otp', 'OTP is required field, minimum 6 length code.').isLength({ min: 6 }),
], verifyEmail);

module.exports = authRoute;