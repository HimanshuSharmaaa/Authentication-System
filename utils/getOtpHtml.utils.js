const getOtpHtml = async (otp) => {
    return `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>OTP Verification</title>
        </head>
        <body style="margin: 0; padding: 20px; font-family: Arial, sans-serif; background-color: #f4f4f4;">
            <div style="max-width: 500px; margin: auto; padding: 30px; background: #ffffff; border-radius: 10px;">
                <h2 style="color: #333; text-align: center;">
                    OTP Verification
                </h2>

                <p style="color: #555; font-size: 16px;">
                    Hello,
                </p>

                <p style="color: #555; font-size: 16px;">
                    Use the following OTP to verify your account:
                </p>

                <h1 style="text-align: center; letter-spacing: 8px; color: #2563eb;">
                    ${otp}
                </h1>

                <p style="color: #777; font-size: 14px;">
                    This OTP is valid for 5 minutes. Please do not share it with anyone.
                </p>

                <p style="color: #555; font-size: 14px;">
                    If you did not request this verification, please ignore this email.
                </p>
            </div>
        </body>
        </html>
    `;
};

module.exports = getOtpHtml;