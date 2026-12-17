const mongoose = require("mongoose");

const sessionSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: [true, 'user is required field'],
    },
    refreshTokenHash: {
        type: String,
        required: [true, 'refreshTokenHash is required field'],
    },
    ip: {
        type: String,
        required: [true, 'ip is required field'],
    },
    userAgent: {
        type: String,
        required: [true, 'userAgent is required field'],
    },
    revoke: {
        type: Boolean,
        default: false,
    },
}, {
    timestamps: true,
});

const sessionModel = mongoose.model("Session", sessionSchema);
module.exports = sessionModel;