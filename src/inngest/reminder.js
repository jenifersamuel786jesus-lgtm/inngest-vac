
const { inngest } = require("./client");
const { pool } = require("./database");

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
                const ticketId = Number(event.data.ticketId);

                const query = await pool.query(
                    "SELECT id, title, status, email FROM tickets WHERE id = $1",
                    [ticketId]
                );

                if (query.rows.length === 0) {
                    return { message: "Ticket not found" };
                }

                const ticket = query.rows[0];

                if (ticket.status === "Resolved") {
                    return { message: "Ticket already resolved" };
                }

                return {
                    message: "Reminder required",
                    ticketId: ticket.id,
                    title: ticket.title,
                    email: ticket.email
                };
            }
        );

        console.log("Ticket reminder result:", result);
        return result;
    }
);

module.exports = { reminderFunction };
