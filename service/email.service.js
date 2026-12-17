const nodemailer = require("nodemailer");
const config = require("../config/config");

const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        type: "OAuth2",
        user: config.google_user,
        clientId: config.google_client_id,
        clientSecret: config.google_client_secret,
        refreshToken: config.google_refresh_token
    }
});

async function testEmail() {
    try {
        await transporter.verify();
        console.log("Email connection successful!");
    } catch (error) {
        console.log("Email connection failed:", error);
    }
}

testEmail();

const sendEmail = async (to, subject, html, text) => {
    try {
        const info = await transporter.sendMail({
            from: config.google_user,
            to: to,
            subject: subject,
            html: html,
            text: text
        });

        console.log("Email sent successfully:", info.messageId);
    } catch (error) {
        console.log("Email sending failed:", error);
    }
};

module.exports = sendEmail;