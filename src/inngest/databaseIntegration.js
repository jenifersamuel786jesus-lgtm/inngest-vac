
const { inngest } = require("./client");
const { getDatabase, saveDatabase } = require("./database");

const databaseIntegration = inngest.createFunction(
    {
        id: "database-integration",
        triggers: [{ event: "ticket/save" }]
    },

    async ({ event, step }) => {
        const result = await step.run(
            "save-ticket-to-database",
            async () => {
                const db = await getDatabase();

                db.run(
                    `INSERT INTO tickets
                    (customer, email, title, description, priority, status, created_at)
                    VALUES (?, ?, ?, ?, ?, ?, ?)`,
                    [
                        event.data.customer,
                        event.data.email,
                        event.data.title,
                        event.data.description,
                        event.data.priority,
                        "Open",
                        new Date().toISOString()
                    ]
                );

                saveDatabase();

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
