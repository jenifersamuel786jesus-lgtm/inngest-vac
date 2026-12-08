require("dotenv").config();
const express = require("express");
const { serve } = require("inngest/express");
const { inngest } = require("./src/inngest/client");
const { welcomeFunction } = require("./src/inngest/welcome");
const { reminderFunction } = require("./src/inngest/reminder");
const { dailyReport } = require("./src/inngest/dailyReport");
const { orderFunction } = require("./src/inngest/order");
const { apiIntegration } = require("./src/inngest/apiIntegration");
const { databaseIntegration } = require("./src/inngest/databaseIntegration");
const { emailIntegration } = require("./src/inngest/emailIntegration");
const app = express();


app.use(express.json());

app.use(
    "/api/inngest",
    serve({
        client: inngest,
        functions: [welcomeFunction,reminderFunction,orderFunction,apiIntegration,databaseIntegration,emailIntegration,dailyReport]
    })
);

app.get("/", (req, res) => {
    res.send("My Inngest Training Server is Running!");
});
app.post("/signup", async (req, res) => {
    try {
        const name = req.body.name;

        if (!name) {
            return res.status(400).json({
                error: "Name is required"
            });
        }

        await inngest.send({
            name: "user/signup",
            data: {
                name: name
            }
        });

        res.json({
            message: "Signup event sent successfully!"
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            error: "Failed to send event"
        });
    }
});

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
            data: {
                ticketId
            }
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

app.post("/order", async (req, res) => {
    const result = await inngest.send({
        name: "order/placed",
        data: {
            orderId: req.body.orderId
        }
    });

    res.json({
        message: "Order event sent",
        result
    });
});
app.post("/cancel-order", async (req, res) => {
    const result = await inngest.send({
        name: "order/cancelled",
        data: {
            orderId: req.body.orderId
        }
    });

    res.json({
        message: "Cancellation event sent",
        result
    });
});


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
            data: {
                email: ticketData.email
            }
        });

        const { getDatabase, saveDatabase } =
            require("./src/inngest/database");

        const db = await getDatabase();

        db.run(
            `INSERT INTO notifications
             (title, message, type, created_at)
             VALUES (?, ?, ?, ?)`,
            [
                "New ticket created",
                `A support ticket was submitted by ${ticketData.customer}`,
                "success",
                new Date().toISOString()
            ]
        );

        saveDatabase();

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

        res.status(500).json({
            error: "Ticket workflow failed"
        });
    }
});

app.patch("/tickets/:id/status", async (req, res) => {
    try {
        const { getDatabase, saveDatabase } = require("./src/inngest/database");
        const db = await getDatabase();

        const id = Number(req.params.id.replace("TK-", ""));
        const { status } = req.body;

        const allowedStatuses = ["Open", "In Progress", "Resolved"];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({ error: "Invalid status" });
        }

        db.run(
            "UPDATE tickets SET status = ? WHERE id = ?",
            [status, id]
        );

        
        db.run(
    `INSERT INTO notifications (title, message, type, created_at)
     VALUES (?, ?, ?, ?)`,
    [
        "Ticket status updated",
        `Ticket TK-${String(id).padStart(4, "0")} changed to ${status}`,
        "info",
        new Date().toISOString()
    ]
);

saveDatabase();

        res.json({ message: "Ticket status updated successfully" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Failed to update ticket status" });
    }
});

// Get one ticket
app.get("/tickets/:id", async (req, res) => {
    try {
        const { getDatabase } = require("./src/inngest/database");
        const db = await getDatabase();
        const id = Number(req.params.id.replace("TK-", ""));

        const result = db.exec(
            "SELECT * FROM tickets WHERE id = ?",
            [id]
        );

        if (!result.length || !result[0].values.length) {
            return res.status(404).json({ error: "Ticket not found" });
        }

        const columns = result[0].columns;
        const values = result[0].values[0];
        const ticket = {};

        columns.forEach((column, index) => {
            ticket[column] = values[index];
        });

        res.json(ticket);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Failed to retrieve ticket" });
    }
});

// Edit ticket
app.put("/tickets/:id", async (req, res) => {
    try {
        const { getDatabase, saveDatabase } = require("./src/inngest/database");
        const db = await getDatabase();
        const id = Number(req.params.id.replace("TK-", ""));

        const { customer, email, title, description, priority } = req.body;

        if (!customer || !email || !title || !description) {
            return res.status(400).json({ error: "All ticket fields are required" });
        }

        db.run(
            `UPDATE tickets
             SET customer = ?, email = ?, title = ?, description = ?, priority = ?
             WHERE id = ?`,
            [customer, email, title, description, priority || "Medium", id]
        );

        if (db.getRowsModified() === 0) {
            return res.status(404).json({ error: "Ticket not found" });
        }

        
        db.run(
    `INSERT INTO notifications (title, message, type, created_at)
     VALUES (?, ?, ?, ?)`,
    [
        "Ticket updated",
        `Ticket TK-${String(id).padStart(4, "0")} was edited`,
        "info",
        new Date().toISOString()
    ]
);

saveDatabase();
        res.json({ message: "Ticket updated successfully" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Failed to update ticket" });
    }
});

// Delete ticket
app.delete("/tickets/:id", async (req, res) => {
    try {
        const { getDatabase, saveDatabase } = require("./src/inngest/database");
        const db = await getDatabase();
        const id = Number(req.params.id.replace("TK-", ""));

        db.run("DELETE FROM tickets WHERE id = ?", [id]);

        if (db.getRowsModified() === 0) {
            return res.status(404).json({ error: "Ticket not found" });
        }
        db.run(
    `INSERT INTO notifications (title, message, type, created_at)
     VALUES (?, ?, ?, ?)`,
    [
        "Ticket deleted",
        `Ticket TK-${String(id).padStart(4, "0")} was deleted`,
        "warning",
        new Date().toISOString()
    ]
);


        saveDatabase();
        res.json({ message: "Ticket deleted successfully" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Failed to delete ticket" });
    }
});

// Get notifications
app.get("/notifications", async (req, res) => {
    try {
        const { getDatabase } = require("./src/inngest/database");
        const db = await getDatabase();

        const result = db.exec(`
            SELECT * FROM notifications
            ORDER BY id DESC
        `);

        if (!result.length) {
            return res.json([]);
        }

        const columns = result[0].columns;

        const notifications = result[0].values.map(row => {
            const item = {};
            columns.forEach((column, index) => {
                item[column] = row[index];
            });
            return item;
        });

        res.json(notifications);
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
        const { getDatabase, saveDatabase } =
            require("./src/inngest/database");

        const db = await getDatabase();
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                error: "Invalid notification ID"
            });
        }

        db.run(
            "UPDATE notifications SET is_read = 1 WHERE id = ?",
            [id]
        );

        if (db.getRowsModified() === 0) {
            return res.status(404).json({
                error: "Notification not found"
            });
        }

        saveDatabase();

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
        const { getDatabase, saveDatabase } =
            require("./src/inngest/database");

        const db = await getDatabase();

        db.run("UPDATE notifications SET is_read = 1");

        saveDatabase();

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

app.get("/tickets", async (req, res) => {
    try {
        const { getDatabase } = require("./src/inngest/database");
        const db = await getDatabase();

        const result = db.exec(
            "SELECT * FROM tickets ORDER BY id DESC"
        );

        if (result.length === 0) {
            return res.json([]);
        }

        const columns = result[0].columns;
        const rows = result[0].values;

        const tickets = rows.map(row => {
            const ticket = {};

            columns.forEach((column, index) => {
                ticket[column] = row[index];
            });

            return ticket;
        });

        res.json(tickets);

    } catch (error) {
        console.error(error);
        res.status(500).json({
            error: "Failed to retrieve tickets"
        });
    }
});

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
app.post("/send-email", async (req, res) => {
    try {
        const result = await inngest.send({
            name: "ticket/email",
            data: {
                email: req.body.email
            }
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

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});