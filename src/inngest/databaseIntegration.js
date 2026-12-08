
const { inngest } = require("./client");
const { pool } = require("./database");

const databaseIntegration = inngest.createFunction(
    {
        id: "database-integration",
        triggers: [{ event: "ticket/save" }]
    },

    async ({ event, step }) => {
        const result = await step.run(
            "save-ticket-to-database",
            async () => {
                await pool.query(
                    `INSERT INTO tickets
                    (customer, email, title, description, priority, status, created_at)
                    VALUES ($1, $2, $3, $4, $5, $6, $7)`,
                    [
                        event.data.customer,
                        event.data.email,
                        event.data.title,
                        event.data.description,
                        event.data.priority || "Medium",
                        "Open",
                        new Date().toISOString()
                    ]
                );

                return {
                    status: "Ticket saved successfully",
                    title: event.data.title
                };
            }
        );

        console.log("Database result:", result);
        return result;
    }
);

module.exports = { databaseIntegration };
