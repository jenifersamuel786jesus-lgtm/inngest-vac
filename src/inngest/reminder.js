
const { inngest } = require("./client");
const { getDatabase } = require("./database");

const reminderFunction = inngest.createFunction(
    {
        id: "ticket-reminder",
        triggers: [
            { event: "ticket/reminder" }
        ]
    },
    async ({ event, step }) => {
        await step.sleep("wait-before-reminder", "10s");

        const result = await step.run(
            "check-ticket-status",
            async () => {
                const db = await getDatabase();

                const ticketId = Number(event.data.ticketId);

                const rows = db.exec(
                    "SELECT id, title, status, email FROM tickets WHERE id = ?",
                    [ticketId]
                );

                if (!rows.length || !rows[0].values.length) {
                    return { message: "Ticket not found" };
                }

                const ticket = rows[0].values[0];
                const [id, title, status, email] = ticket;

                if (status === "Resolved") {
                    return { message: "Ticket already resolved" };
                }

                return {
                    message: "Reminder required",
                    ticketId: id,
                    title,
                    email
                };
            }
        );

        console.log("Ticket reminder result:", result);
        return result;
    }
);

module.exports = { reminderFunction };
