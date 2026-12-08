
const { inngest } = require("./client");
const { getDatabase } = require("./database");

const dailyReport = inngest.createFunction(
    {
        id: "daily-ticket-report",
        triggers: [
            { cron: "*/1 * * * *" }
        ]
    },
    async ({ step }) => {
        const report = await step.run(
            "generate-ticket-report",
            async () => {
                const db = await getDatabase();

                const rows = db.exec(`
                    SELECT status, COUNT(*) AS total
                    FROM tickets
                    GROUP BY status
                `);

                const counts = {
                    Open: 0,
                    "In Progress": 0,
                    Resolved: 0
                };

                if (rows.length) {
                    rows[0].values.forEach(([status, total]) => {
                        counts[status] = total;
                    });
                }

                const totalTickets =
                    counts.Open +
                    counts["In Progress"] +
                    counts.Resolved;

                return {
                    generatedAt: new Date().toISOString(),
                    totalTickets,
                    ...counts
                };
            }
        );

        console.log("Daily Ticket Report:", report);
        return report;
    }
);

module.exports = { dailyReport };
