const otpGenerater = require('../utils/otpGenerater.utils');
const sessionModel = require('../model/sessionSchema.model');
const { validationResult } = require('express-validator');
const getOtpHtml = require('../utils/getOtpHtml.utils');
const userModel = require('../model/userSchema.model');
const sendEmail = require('../service/email.service');
const otpModel = require('../model/otpSchema.model');
const config = require('../config/config');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');

const register = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ success: false, message: 'Invalid request format', errors: errors.array() });

    try {
        const { name, email, password } = req.body;
        const AlreadyExists = await userModel.findOne({ email });
        if (AlreadyExists) return res.status(409).json({ success: false, message: 'User With Email Already Exists' });

        const hashedPassword = crypto.createHash("sha256").update(password).digest("hex");
        const newUser = await userModel.create({ name, email, password: hashedPassword });

        const otp = await otpGenerater();
        const html = await getOtpHtml(otp);

        const otpHash = crypto.createHash("sha256").update(otp).digest("hex");
        const saveOtp = await otpModel.create({
            userId: newUser._id,
            email: newUser.email,
            otpHash,
            expiresAt: new Date(Date.now() + 5 * 60 * 1000)
        });

        if (!saveOtp) return res.status(401).json({ success: false, message: 'Error while creating Otp', saveOtp });

        await sendEmail(email, "OTP Verification", html, `Your OTP code is ${otp}`);
        return res.status(201).json({ success: true, message: 'OTP sent to mail. use OTP to verify yourself..', newUser: { name: newUser.name, email: newUser.email, verified: newUser.verified } });
    } catch (error) {
        console.log('Error in register User :', error);
        return res.status(500).json({ success: false, message: 'Internal Serevr Error' });
    }
};

const login = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ success: false, message: 'Invalid request format', errors: errors.array() });

    try {
        const { email, password } = req.body;
        const user = await userModel.findOne({ email });
        if (!user) return res.status(400).json({ success: false, message: 'User With this Email Not Found.' });
        if (!user.verified) return res.status(401).json({ success: false, message: 'Verify Email Address first' });

        const hashedPassword = crypto.createHash("sha256").update(password).digest("hex");
        if (hashedPassword !== user.password) return res.status(401).json({ success: false, message: 'Invalid Password' });

        const refreshToken = jwt.sign({ id: user._id }, config.jwt_refresh_token_secret, { expiresIn: '7d' });
        const refreshTokenHash = crypto.createHash("sha256").update(refreshToken).digest("hex");

        const session = await sessionModel.create({
            userId: user._id,
            refreshTokenHash,
            ip: req.ip,
            userAgent: req.headers["user-agent"]
        });

        const accessToken = jwt.sign({ id: user._id, sessionId: session._id }, config.jwt_access_token_secret, { expiresIn: '15m' });

        res.cookie('refreshToken', refreshToken, {
            httpOnly: true,
            secure: true,
            sameSite: 'strict',
            maxAge: 7 * 24 * 60 * 60 * 1000
        });

        console.log('login successfully');
        return res.status(200).json({ success: true, message: 'User login successfully.', user: { name: user.name, email: user.email }, token: accessToken });
    } catch (error) {
        console.log('Error in login User', error);
        return res.status(500).json({ success: false, message: 'Internal Serevr Error' });
    }
};

const getUser = async (req, res) => {
    try {
        const user = await userModel.findById(req.id);
        if (!user) return res.status(404).json({ success: false, message: 'User Not Found.' });

        return res.status(200).json({ success: true, message: 'User found successfully.', user: { name: user.name, email: user.email } });
    } catch (error) {
        console.log('Error in getUser User', error);
        return res.status(500).json({ success: false, message: 'Internal Serevr Error' });
    }
};

const getAllUsers = async (req, res) => {
    try {
        const allUsers = await userModel.find().select('-password');
        if (!allUsers || allUsers.length === 0) return res.status(404).json({ success: false, message: 'No Users Find.' });

        return res.status(200).json({ success: true, message: 'Fetched all users sucessfully.', totalUser: allUsers.length, users: allUsers });
    } catch (error) {
        console.log('Error in getAllUsers', error);
        return res.status(500).json({ success: false, message: 'Internal Serevr Error' });
    }
};

const deleteUser = async (req, res) => {
    try {
        const user = await userModel.findByIdAndDelete(req.id);
        if (!user) return res.status(400).json({ success: false, message: 'User Not Found.', user });

        await otpModel.deleteMany({ userId: user._id });
        return res.status(200).json({ success: true, message: 'Account deactivated successfully.' });
    } catch (error) {
        console.log('Error in deleteUser', error);
        return res.status(500).json({ success: false, message: 'Internal Serevr Error' });
    }
};

const refreshToken = async (req, res) => {
    try {
        const refreshToken = req.cookies.refreshToken;
        if (!refreshToken) return res.status(401).json({ success: false, message: 'refreshToken Not Found.' });

        const decoded = jwt.verify(refreshToken, config.jwt_refresh_token_secret);
        const refreshTokenHash = crypto.createHash("sha256").update(refreshToken).digest("hex");
        const session = await sessionModel.findOne({
            userId: decoded.id,
            refreshTokenHash,
            revoke: false
        });

        if (!session) return res.status(401).json({ success: false, message: 'Invalid refreshToken' });

        const accessToken = jwt.sign({ id: decoded.id, sessionId: session._id }, config.jwt_access_token_secret, { expiresIn: '15m' });

        const newRefreshToken = jwt.sign({ id: decoded.id }, config.jwt_refresh_token_secret, { expiresIn: '7d' });
        const newRefreshTokenHash = crypto.createHash("sha256").update(newRefreshToken).digest("hex");

        session.refreshTokenHash = newRefreshTokenHash;
        await session.save();

        res.cookie('refreshToken', newRefreshToken, {
            httpOnly: true,
            secure: true,
            sameSite: 'strict',
            maxAge: 7 * 24 * 60 * 60 * 1000
        });

        return res.status(200).json({ success: true, message: 'new Token generated.', token: accessToken });
    } catch (error) {
        console.log('Error in getUser User', error);
        return res.status(500).json({ success: false, message: 'Internal Serevr Error' });
    }
};

const logout = async (req, res) => {
    try {
        const refreshToken = req.cookies.refreshToken;
        if (!refreshToken) return res.status(401).json({ success: false, message: 'RefreshToken not found' });

        const refreshTokenHash = crypto.createHash("sha256").update(refreshToken).digest("hex");
        const session = await sessionModel.findOne({
            refreshTokenHash,
            revoke: false
        });

        if (!session) return res.status(401).json({ success: false, message: 'No active session found' });

        session.revoke = true;
        await session.save();
        res.clearCookie('refreshToken');
        return res.status(200).json({ success: true, message: 'Logout successfully' });
    } catch (error) {
        console.log('Error in logout User', error);
        return res.status(500).json({ success: false, message: 'Internal Serevr Error' });
    }
};

const logoutAll = async (req, res) => {
    try {
        const refreshToken = req.cookies.refreshToken;
        if (!refreshToken) return res.status(401).json({ success: false, message: 'refreshToken not found' });

        const decoded = jwt.verify(refreshToken, config.jwt_refresh_token_secret);
        if (!decoded) return res.status(401).json({ success: false, message: 'Invalid refreshToken' });

        await sessionModel.updateMany({ userId: decoded.id, revoke: false }, { revoke: true });
        res.clearCookie('refreshToken');

        return res.status(200).json({ success: true, message: 'logout All successfully.' });
    } catch (error) {
        console.log('Error in logoutAll.', error);
        return res.status(500).json({ success: false, message: 'Internal Serevr Error' });
    }
};

const verifyEmail = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ success: false, message: 'Invalid request format', errors: errors.array() });

    try {
        const { otp, email } = req.body;
        const otpHash = crypto.createHash("sha256").update(otp).digest("hex");

        const savedOtp = await otpModel.findOne({ email, otpHash, expiresAt: { $gt: new Date() } });
        if (!savedOtp) return res.status(400).json({ success: false, message: 'Invalid OTP or Expired OTP.' });

        const user = await userModel.findByIdAndUpdate(savedOtp.userId, { verified: true }, { returnDocument: 'after' });
        if (!user) return res.status(400).json({ success: false, message: 'Invalid Email Address', user });
        await otpModel.deleteMany({ user: savedOtp.user });

        return res.status(200).json({ success: true, message: 'User Verified Successfully', user: { name: user.name, email: user.email, verified: user.verified } });
    } catch (error) {
        console.log('Error in verifyEmail Address', error);
        return res.status(500).json({ success: false, message: 'Internal Server Error' });
    }
};

const resendOtp = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ success: false, message: 'Invalid request format', errors: errors.array() });

    try {
        const { email } = req.body;
        const user = await userModel.findOne({ email });
        if (!user) return res.status(404).json({ success: false, message: 'Invalid Email Address or User Not Found.' });
        if (user.verified) return res.status(401).json({ success: false, message: 'Already verified user.' });

        const otp = await otpGenerater();
        const html = await getOtpHtml(otp);

        const otpHash = crypto.createHash("sha256").update(otp).digest("hex");
        const saveOtp = await otpModel.findOneAndUpdate({ userId: user._id },
            {
                otpHash,
                expiresAt: new Date(Date.now() + 5 * 60 * 1000)
            }
        );
        if (!saveOtp) return res.status(400).json({ success: false, message: 'Error while updating otp in db.', saveOtp });

        await sendEmail(email, "OTP Verification", html, `Your OTP code is ${otp}`);
        return res.status(201).json({ success: true, message: 'New OTP sent to mail. use OTP to verify yourself..', user: { name: user.name, email: user.email, verified: user.verified } });
    } catch (error) {
        console.log('Error in resendOtp.', error);
        return res.status(500).json({ success: false, message: 'Internal Server Error' });
    }
}

module.exports = { register, login, resendOtp, logout, logoutAll, getAllUsers, getUser, deleteUser, refreshToken, verifyEmail };