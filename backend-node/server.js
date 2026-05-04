const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const cors = require("cors");
const bodyParser = require("body-parser");

const app = express();

app.use(cors());
app.use(bodyParser.json());

// 🔴 DATABASE PATH (IMPORTANT)
const db = new sqlite3.Database("skill_exchange.db", (err) => {
    if (err) console.log(err.message);
    else console.log("Connected to SQLite database");
});


// ================= SIGNUP =================
app.post("/signup", (req, res) => {
    const { name, email, username, password } = req.body;

    const sql = "INSERT INTO users (name, email, username, password) VALUES (?, ?, ?, ?)";

    db.run(sql, [name, email, username, password], function(err) {
        if (err) {
            return res.send({ success: false, message: err.message });
        }

        res.send({ success: true, name: name });
    });
});


// ================= LOGIN =================
app.post("/login", (req, res) => {
    const { username, password } = req.body;

    const sql = "SELECT * FROM users WHERE username=? AND password=?";

    db.get(sql, [username, password], (err, row) => {
        if (row) {
            res.send({ success: true, userId: row.id });
        } else {
            res.send({ success: false });
        }
    });
});


// ================= ADD SKILL =================
app.post("/addSkill", (req, res) => {
    const { userId, skill, level, type } = req.body;

    const sql = "INSERT INTO skills (user_id, skill_name, level, type) VALUES (?, ?, ?, ?)";

    db.run(sql, [userId, skill, level, type], function(err) {
        if (err) {
            return res.send({ success: false });
        }

        res.send({ success: true });
    });
});


// ================= SEARCH =================
app.get("/search", (req, res) => {
    const { skill, type } = req.query;
    const opposite = type === "offer" ? "want" : "offer";

    const sql = `
        SELECT users.id, users.name, users.email,
               skills.skill_name, skills.level
        FROM skills
        JOIN users ON skills.user_id = users.id
        WHERE skills.skill_name=? AND skills.type=?
    `;

    db.all(sql, [skill, opposite], (err, rows) => {
        if (err) return res.send([]);
        res.send(rows);
    });
});


// ================= REQUEST =================
app.post("/request", (req, res) => {
    const { sender, receiver, message } = req.body;

    const sql = "INSERT INTO requests (sender_id, receiver_id, message, status) VALUES (?, ?, ?, 'pending')";

    db.run(sql, [sender, receiver, message], function(err) {
        if (err) return res.send({ success: false });
        res.send({ success: true });
    });
});


// ================= START SERVER =================
app.listen(3000, () => {
    console.log("🚀 Server running on http://localhost:3000");
});
// GET REQUESTS
app.get("/requests/:userId", (req, res) => {
    const userId = req.params.userId;

    const sql = `
        SELECT requests.id, users.name AS sender_name, requests.message, requests.status
        FROM requests
        JOIN users ON requests.sender_id = users.id
        WHERE receiver_id = ?
    `;

    db.all(sql, [userId], (err, rows) => {
        res.send(rows);
    });
});
// ================= UPDATE REQUEST STATUS =================
app.post("/updateRequest", (req, res) => {
    const { requestId, status } = req.body;

    const sql = "UPDATE requests SET status = ? WHERE id = ?";

    db.run(sql, [status, requestId], function(err) {
        if (err) {
            return res.send({ success: false });
        }

        res.send({ success: true });
    });
});