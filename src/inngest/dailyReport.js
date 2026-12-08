
const { inngest } = require("./client");
const { pool } = require("./database");

const dailyReport = inngest.createFunction(
    {
        id: "daily-ticket-report",
        triggers: [
            { cron: "TZ=Asia/Kolkata 0 9 * * *" }
        ]
    },
    async ({ step }) => {
        const report = await step.run(
            "generate-ticket-report",
            async () => {
                const result = await pool.query(`
                    SELECT status, COUNT(*) AS total
                    FROM tickets
                    GROUP BY status
                `);

                const counts = {
                    Open: 0,
                    "In Progress": 0,
                    Resolved: 0
                };

                result.rows.forEach(row => {
                    counts[row.status] = Number(row.total);
                });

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
