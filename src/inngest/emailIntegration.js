
const { inngest } = require("./client");
const nodemailer = require("nodemailer");

const emailIntegration = inngest.createFunction(
    {
        id: "email-integration",
        triggers: [
            { event: "ticket/email" }
        ]
    },

    async ({ event, step }) => {

        const result = await step.run(
            "send-test-email",
            async () => {

                const testAccount =
                    await nodemailer.createTestAccount();

                const transporter = nodemailer.createTransport({
                    host: "smtp.ethereal.email",
                    port: 587,
                    secure: false,
                    auth: {
                        user: testAccount.user,
                        pass: testAccount.pass
                    }
                });

                const info = await transporter.sendMail({
                    from: '"Inngest Training" <test@example.com>',
                    to: event.data.email,
                    subject: "Ticket Created Successfully",
                    text: "Your ticket has been created successfully."
                });

                return {
                    message: "Test email created",
                    previewUrl: nodemailer.getTestMessageUrl(info)
                };
            }
        );

        console.log("Email result:", result);

        return result;
    }
);

module.exports = { emailIntegration };
