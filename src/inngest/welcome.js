const { inngest } = require("./client");
let attempts = 0;
const welcomeFunction = inngest.createFunction(
    {
        id: "welcome-new-user",
        retries: 3,
        triggers: [
            { event: "user/signup" }
        ]
    },
    async ({ event, step }) => {
        const result = await step.run(
            "create-welcome-message",
            async () => {
                attempts++;

                console.log("Attempt:", attempts);

                if (attempts < 3) {
                    throw new Error("Temporary service failure");
                }

                const message = `Welcome ${event.data.name}!`;

                console.log(message);

                return { message };
            }
        );

        return result;
    }
);

module.exports = { welcomeFunction };