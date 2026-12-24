const emailTemplate = ({
    title,
    greeting = "Hello!",
    message,
    otp,
    expiryMinutes,
    footer = "Thank you for using Note Sharing App."
}) => {

    return `
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>${title}</title>
    </head>

    <body style="margin:0; padding:20px; background:#f4f4f4;
                 font-family:Arial,sans-serif;">

        <div style="max-width:500px; margin:auto; background:#ffffff;
                    padding:30px; border-radius:10px;">

            <h2 style="color:#2563eb;">Note Sharing App</h2>

            <h3>${title}</h3>

            <p>${greeting}</p>

            <p>${message}</p>

            ${otp ? `
                <div style="background:#f1f5f9; padding:20px;
                            text-align:center; border-radius:8px;">
                    <h1 style="letter-spacing:8px; color:#2563eb;">
                        ${otp}
                    </h1>
                </div>

                <p>This OTP expires in ${expiryMinutes} minutes.</p>
            ` : ""}

            <p style="color:#64748b; font-size:13px;">
                ${footer}
            </p>

            <hr>

            <p style="font-size:12px; color:#94a3b8;">
                This is an automated email. Please do not reply.
            </p>

        </div>
    </body>
    </html>
    `;
};

export default emailTemplate;