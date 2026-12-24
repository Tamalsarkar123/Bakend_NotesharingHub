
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

    <body style="
        margin: 0;
        padding: 30px 15px;
        background-color: #F8FAFC;
        font-family: Arial, Helvetica, sans-serif;
    ">

        <div style="
            max-width: 520px;
            margin: 0 auto;
            background-color: #FFFFFF;
            border: 1px solid #E2E8F0;
            border-radius: 10px;
            overflow: hidden;
        ">

            <!-- Header -->
            <div style="
                background-color: #1E293B;
                padding: 24px;
                text-align: center;
            ">
                <h2 style="
                    margin: 0;
                    color: #FFFFFF;
                    font-size: 22px;
                    font-weight: 600;
                ">
                    Note Sharing App
                </h2>

                <p style="
                    margin: 8px 0 0;
                    color: #CBD5E1;
                    font-size: 13px;
                ">
                    Your Academic Learning Platform
                </p>
            </div>

            <!-- Main Content -->
            <div style="padding: 30px;">

                <h2 style="
                    margin: 0 0 20px;
                    color: #1E293B;
                    font-size: 21px;
                ">
                    ${title}
                </h2>

                <p style="
                    color: #334155;
                    font-size: 15px;
                    line-height: 1.7;
                ">
                    ${greeting}
                </p>

                <p style="
                    color: #475569;
                    font-size: 14px;
                    line-height: 1.7;
                ">
                    ${message}
                </p>

                ${otp ? `
                    <!-- OTP Section -->
                    <div style="
                        margin: 25px 0;
                        padding: 24px;
                        text-align: center;
                        background-color: #EFF6FF;
                        border: 1px solid #DBEAFE;
                        border-radius: 8px;
                    ">

                        <p style="
                            margin: 0 0 12px;
                            color: #475569;
                            font-size: 13px;
                        ">
                            Your One-Time Password
                        </p>

                        <h1 style="
                            margin: 0;
                            color: #2563EB;
                            font-size: 32px;
                            letter-spacing: 8px;
                            font-weight: 700;
                        ">
                            ${otp}
                        </h1>

                        <p style="
                            margin: 15px 0 0;
                            color: #64748B;
                            font-size: 12px;
                        ">
                            Valid for ${expiryMinutes} minutes
                        </p>

                    </div>

                    <p style="
                        color: #64748B;
                        font-size: 13px;
                        line-height: 1.6;
                    ">
                        For your security, never share this OTP
                        with anyone.
                    </p>
                ` : ""}

                <p style="
                    margin-top: 25px;
                    color: #475569;
                    font-size: 13px;
                    line-height: 1.6;
                ">
                    ${footer}
                </p>

            </div>

            <!-- Footer -->
            <div style="
                padding: 18px;
                background-color: #F1F5F9;
                border-top: 1px solid #E2E8F0;
                text-align: center;
            ">

                <p style="
                    margin: 0;
                    color: #64748B;
                    font-size: 12px;
                ">
                    This is an automated email.
                    Please do not reply.
                </p>

                <p style="
                    margin: 8px 0 0;
                    color: #94A3B8;
                    font-size: 11px;
                ">
                    &copy; ${new Date().getFullYear()} Note Sharing App.
                    All rights reserved.
                </p>

            </div>

        </div>

    </body>
    </html>
    `;
};

export default emailTemplate;
