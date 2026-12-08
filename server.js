
require("dotenv").config();

const express = require("express");
const { serve } = require("inngest/express");
const { inngest } = require("./src/inngest/client");
const { pool, initDatabase } = require("./src/inngest/database");

const { welcomeFunction } = require("./src/inngest/welcome");
const { reminderFunction } = require("./src/inngest/reminder");
const { dailyReport } = require("./src/inngest/dailyReport");
const { orderFunction } = require("./src/inngest/order");
const { apiIntegration } = require("./src/inngest/apiIntegration");
const { databaseIntegration } = require("./src/inngest/databaseIntegration");
const { emailIntegration } = require("./src/inngest/emailIntegration");

const app = express();

app.use(express.json());

// CORS for the deployed frontend
app.use((req, res, next) => {
    res.header(
        "Access-Control-Allow-Origin",
        process.env.FRONTEND_URL || "*"
    );
    res.header(
        "Access-Control-Allow-Methods",
        "GET, POST, PUT, PATCH, DELETE, OPTIONS"
    );
    res.header(
        "Access-Control-Allow-Headers",
        "Content-Type, Authorization"
    );

    if (req.method === "OPTIONS") {
        return res.sendStatus(204);
    }

    next();
});

// Inngest functions
app.use(
    "/api/inngest",
    serve({
        client: inngest,
        functions: [
            welcomeFunction,
            reminderFunction,
            orderFunction,
            apiIntegration,
            databaseIntegration,
            emailIntegration,
            dailyReport
        ]
    })
);

// Health check
app.get("/", (req, res) => {
    res.send("TicketFlow Backend is Running!");
});

// Signup
app.post("/signup", async (req, res) => {
    try {
        const { name } = req.body;

        if (!name) {
            return res.status(400).json({ error: "Name is required" });
        }

        await inngest.send({
            name: "user/signup",
            data: { name }
        });

        res.json({ message: "Signup event sent successfully!" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Failed to send event" });
    }
});

// Reminder
app.post("/remind", async (req, res) => {
    try {
        const ticketId = Number(
            String(req.body.ticketId).replace("TK-", "")
        );

        if (!Number.isInteger(ticketId) || ticketId <= 0) {
            return res.status(400).json({
                error: "A valid ticket ID is required"
            });
        }

        const result = await inngest.send({
            name: "ticket/reminder",
            data: { ticketId }
        });

        res.json({
            message: "Ticket reminder event sent!",
            result
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            error: "Failed to send ticket reminder"
        });
    }
});

// Order
app.post("/order", async (req, res) => {
    try {
        const result = await inngest.send({
            name: "order/placed",
            data: { orderId: req.body.orderId }
        });

        res.json({ message: "Order event sent", result });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Order event failed" });
    }
});

// Cancel order
app.post("/cancel-order", async (req, res) => {
    try {
        const result = await inngest.send({
            name: "order/cancelled",
            data: { orderId: req.body.orderId }
        });

        res.json({ message: "Cancellation event sent", result });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Cancellation event failed" });
    }
});

// Create ticket
app.post("/ticket", async (req, res) => {
    try {
        const ticketData = {
            customer: req.body.customer,
            email: req.body.email,
            title: req.body.title,
            description: req.body.description,
            priority: req.body.priority || "Medium"
        };

        if (
            !ticketData.customer ||
            !ticketData.email ||
            !ticketData.title ||
            !ticketData.description
        ) {
            return res.status(400).json({
                error: "All ticket fields are required"
            });
        }

        const apiResult = await inngest.send({
            name: "ticket/created",
            data: ticketData
        });

        const databaseResult = await inngest.send({
            name: "ticket/save",
            data: ticketData
        });

        const emailResult = await inngest.send({
            name: "ticket/email",
            data: { email: ticketData.email }
        });

        await pool.query(
            `INSERT INTO notifications
             (title, message, type, created_at)
             VALUES ($1, $2, $3, $4)`,
            [
                "New ticket created",
                `A support ticket was submitted by ${ticketData.customer}`,
                "success",
                new Date().toISOString()
            ]
        );

        res.json({
            message: "All three ticket events sent successfully!",
            results: {
                api: apiResult,
                database: databaseResult,
                email: emailResult
            }
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Ticket workflow failed" });
    }
});

// Update ticket status
app.patch("/tickets/:id/status", async (req, res) => {
    try {
        const id = Number(req.params.id.replace("TK-", ""));
        const { status } = req.body;

        const allowedStatuses = ["Open", "In Progress", "Resolved"];

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({ error: "Invalid ticket ID" });
        }

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({ error: "Invalid status" });
        }

        const result = await pool.query(
            "UPDATE tickets SET status = $1 WHERE id = $2",
            [status, id]
        );

        if (result.rowCount === 0) {
            return res.status(404).json({ error: "Ticket not found" });
        }

        await pool.query(
            `INSERT INTO notifications
             (title, message, type, created_at)
             VALUES ($1, $2, $3, $4)`,
            [
                "Ticket status updated",
                `Ticket TK-${String(id).padStart(4, "0")} changed to ${status}`,
                "info",
                new Date().toISOString()
            ]
        );

        res.json({ message: "Ticket status updated successfully" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Failed to update ticket status" });
    }
});

// Get one ticket
app.get("/tickets/:id", async (req, res) => {
    try {
        const id = Number(req.params.id.replace("TK-", ""));

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({ error: "Invalid ticket ID" });
        }

        const result = await pool.query(
            "SELECT * FROM tickets WHERE id = $1",
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: "Ticket not found" });
        }

        res.json(result.rows[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Failed to retrieve ticket" });
    }
});

// Edit ticket
app.put("/tickets/:id", async (req, res) => {
    try {
        const id = Number(req.params.id.replace("TK-", ""));
        const { customer, email, title, description, priority } = req.body;

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({ error: "Invalid ticket ID" });
        }

        if (!customer || !email || !title || !description) {
            return res.status(400).json({
                error: "All ticket fields are required"
            });
        }

        const result = await pool.query(
            `UPDATE tickets
             SET customer = $1,
                 email = $2,
                 title = $3,
                 description = $4,
                 priority = $5
             WHERE id = $6`,
            [customer, email, title, description, priority || "Medium", id]
        );

        if (result.rowCount === 0) {
            return res.status(404).json({ error: "Ticket not found" });
        }

        await pool.query(
            `INSERT INTO notifications
             (title, message, type, created_at)
             VALUES ($1, $2, $3, $4)`,
            [
                "Ticket updated",
                `Ticket TK-${String(id).padStart(4, "0")} was edited`,
                "info",
                new Date().toISOString()
            ]
        );

        res.json({ message: "Ticket updated successfully" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Failed to update ticket" });
    }
});

// Delete ticket
app.delete("/tickets/:id", async (req, res) => {
    try {
        const id = Number(req.params.id.replace("TK-", ""));

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({ error: "Invalid ticket ID" });
        }

        const result = await pool.query(
            "DELETE FROM tickets WHERE id = $1",
            [id]
        );

        if (result.rowCount === 0) {
            return res.status(404).json({ error: "Ticket not found" });
        }

        await pool.query(
            `INSERT INTO notifications
             (title, message, type, created_at)
             VALUES ($1, $2, $3, $4)`,
            [
                "Ticket deleted",
                `Ticket TK-${String(id).padStart(4, "0")} was deleted`,
                "warning",
                new Date().toISOString()
            ]
        );

        res.json({ message: "Ticket deleted successfully" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Failed to delete ticket" });
    }
});

// Get notifications
app.get("/notifications", async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT * FROM notifications ORDER BY id DESC"
        );

        res.json(result.rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({
            error: "Failed to retrieve notifications"
        });
    }
});

// Mark one notification as read
app.patch("/notifications/:id/read", async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                error: "Invalid notification ID"
            });
        }

        const result = await pool.query(
            "UPDATE notifications SET is_read = 1 WHERE id = $1",
            [id]
        );

        if (result.rowCount === 0) {
            return res.status(404).json({
                error: "Notification not found"
            });
        }

        res.json({ message: "Notification marked as read" });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            error: "Failed to update notification"
        });
    }
});

// Mark all notifications as read
app.post("/notifications/read-all", async (req, res) => {
    try {
        await pool.query(
            "UPDATE notifications SET is_read = 1"
        );

        res.json({
            message: "All notifications marked as read"
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            error: "Failed to update notifications"
        });
    }
});

// Get all tickets
app.get("/tickets", async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT * FROM tickets ORDER BY id DESC"
        );

        res.json(result.rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({
            error: "Failed to retrieve tickets"
        });
    }
});

// Send database event
app.post("/save-ticket", async (req, res) => {
    try {
        const result = await inngest.send({
            name: "ticket/save",
            data: {
                title: req.body.title,
                description: req.body.description
            }
        });

        res.json({
            message: "Database event sent successfully!",
            result
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            error: "Database event failed"
        });
    }
});

// Send email event
app.post("/send-email", async (req, res) => {
    try {
        const result = await inngest.send({
            name: "ticket/email",
            data: { email: req.body.email }
        });

        res.json({
            message: "Email event sent successfully!",
            result
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            error: "Failed to send email event"
        });
    }
});

// Start server after database initialization
const PORT = process.env.PORT || 3000;

initDatabase()
    .then(() => {
        app.listen(PORT, () => {
            console.log(`TicketFlow server running on port ${PORT}`);
        });
    })
    .catch(error => {
        console.error("Database initialization failed:", error);
        process.exit(1);
    });
