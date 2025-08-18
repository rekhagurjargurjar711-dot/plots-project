const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");
const bodyParser = require("body-parser");
const path = require("path");

const app = express();
app.use(cors());
app.use(bodyParser.json());

// ====== Static Files Serve ======
app.use(express.static(path.join(__dirname, "public"))); // public folder

// ====== MySQL Connection ======
require("dotenv").config();

const db = mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME,
  port: 3306
});


db.connect(err => {
  if (err) {
    console.error("❌ MySQL connection error:", err);
    process.exit(1);
  }
  console.log("✅ MySQL Connected!");
});

// ====== API Routes ======

// Get all plots
app.get("/plots", (req, res) => {
  db.query("SELECT * FROM plots ORDER BY id", (err, results) => {
    if (err) return res.status(500).json({ error: err });
    res.json(results);
  });
});

// Get single plot by ID
app.get("/plots/:id", (req, res) => {
  db.query("SELECT * FROM plots WHERE id = ?", [req.params.id], (err, results) => {
    if (err) return res.status(500).json({ error: err });
    if (results.length === 0) return res.status(404).json({ message: "Plot not found" });
    res.json(results[0]);
  });
});

// Update plot (Admin) - without size & price
app.put("/plots/:id", (req, res) => {
  const { sold, note } = req.body; // size & price removed
  db.query(
    "UPDATE plots SET sold = ?, note = ? WHERE id = ?", // size & price removed
    [sold, note, req.params.id],
    (err) => {
      if (err) return res.status(500).json({ error: err });
      res.json({ message: "✅ Plot updated successfully" });
    }
  );
});

// ====== Serve HTML Pages ======
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html")); // User page
});

app.get("/admin", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "admin.html")); // Admin page
});

// ====== Start Server ======
app.listen(3000, () => {
  console.log("🚀 Server running on http://localhost:3000");
});
