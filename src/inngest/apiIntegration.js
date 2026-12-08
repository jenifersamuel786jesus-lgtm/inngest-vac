
const { inngest } = require("./client");

const apiIntegration = inngest.createFunction(
    {
        id: "api-integration",
        retries: 3,
        triggers: [
            { event: "ticket/created" }
        ]
    },

    async ({ event, step }) => {

        const result = await step.run(
            "call-external-api",
            async () => {

                const response = await fetch(
                    "https://jsonplaceholder.typicode.com/posts",
                    {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify({
                            title: event.data.title,
                            body: event.data.description,
                            userId: 1
                        })
                    }
                );

                if (!response.ok) {
                    throw new Error("API request failed");
                }

                return await response.json();
            }
        );

        console.log("API Response:", result);

        return result;
    }
);

module.exports = { apiIntegration };
