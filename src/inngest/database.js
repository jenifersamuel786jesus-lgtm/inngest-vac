
const initSqlJs = require("sql.js");
const fs = require("fs");
const path = require("path");

const dbPath = path.join(__dirname, "tickets.db");

let db;

async function getDatabase() {
    if (!db) {
        const SQL = await initSqlJs();

        if (fs.existsSync(dbPath)) {
            const fileBuffer = fs.readFileSync(dbPath);
            db = new SQL.Database(fileBuffer);
        } else {
            db = new SQL.Database();
        }

        db.run(`
            CREATE TABLE IF NOT EXISTS tickets (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                customer TEXT,
                email TEXT,
                title TEXT,
                description TEXT,
                priority TEXT DEFAULT 'Medium',
                status TEXT DEFAULT 'Open',
                created_at TEXT
            )
        `);

        const columns = db.exec("PRAGMA table_info(tickets)")[0].values;
        const existingColumns = columns.map(column => column[1]);

        const newColumns = {
            customer: "TEXT",
            email: "TEXT",
            priority: "TEXT DEFAULT 'Medium'",
            status: "TEXT DEFAULT 'Open'",
            created_at: "TEXT"
        };

        for (const [column, type] of Object.entries(newColumns)) {
            if (!existingColumns.includes(column)) {
                db.run(`ALTER TABLE tickets ADD COLUMN ${column} ${type}`);
            }
        }

        db.run(`
            CREATE TABLE IF NOT EXISTS notifications (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                message TEXT NOT NULL,
                type TEXT DEFAULT 'info',
                is_read INTEGER DEFAULT 0,
                created_at TEXT
            )
        `);

        saveDatabase();
    }

    return db;
}

function saveDatabase() {
    if (!db) return;

    const data = db.export();
    fs.writeFileSync(dbPath, Buffer.from(data));
}

module.exports = {
    getDatabase,
    saveDatabase
};
