
const { inngest } = require("./client");

const emailIntegration = inngest.createFunction(
    {
        id: "email-integration",
        triggers: [
            { event: "ticket/email" }
        ]
    },

    async ({ event, step }) => {
        const result = await step.run(
            "prepare-email-notification",
            async () => {
                return {
                    message: "Email notification prepared successfully",
                    recipient: event.data.email,
                    subject: "Ticket Created Successfully",
                    status: "Prepared",
                    preparedAt: new Date().toISOString()
                };
            }
        );

        console.log("Email notification:", result);

        return result;
    }
);

module.exports = { emailIntegration };
