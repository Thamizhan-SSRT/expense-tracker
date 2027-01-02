
const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

const db = new sqlite3.Database("./expenses.db");

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

db.run(`
CREATE TABLE IF NOT EXISTS expenses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT,
    amount REAL,
    category TEXT
)
`);

app.get("/api/expenses", (req, res) => {
    db.all("SELECT * FROM expenses ORDER BY id DESC", [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

app.post("/api/expenses", (req, res) => {
    const { title, amount, category } = req.body;

    if (!title || !Number.isFinite(Number(amount)) || Number(amount) <= 0) {
        return res.status(400).json({ error: "Invalid expense details" });
    }

    db.run(
        "INSERT INTO expenses (title, amount, category) VALUES (?, ?, ?)",
        [title, Number(amount), category],
        function (err) {
            if (err) return res.status(500).json({ error: err.message });
            res.status(201).json({ id: this.lastID, title, amount, category });
        }
    );
});

app.delete("/api/expenses/:id", (req, res) => {
    db.run("DELETE FROM expenses WHERE id = ?", [req.params.id], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ success: true });
    });
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
