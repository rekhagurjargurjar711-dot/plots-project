cat > server.js <<'SERVER_EOF'
require("dotenv").config({ override: true });
const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");
const bodyParser = require("body-parser");
const path = require("path");

const app = express();
app.use(cors());
app.use(bodyParser.json());

// Static files
app.use(express.static(path.join(__dirname, "public")));

// MySQL connection (use .env values)
const db = mysql.createConnection({
  host: process.env.DB_HOST || '127.0.0.1',
  user: process.env.DB_USER || 'plotsuser',
  password: process.env.DB_PASS || '',
  database: process.env.DB_NAME || 'plotsdb',
  port: process.env.DB_PORT ? parseInt(process.env.DB_PORT) : 3306
});

db.connect(err => {
  if (err) {
    console.error("❌ MySQL connection error:", err);
    process.exit(1);
  }
  console.log("✅ MySQL Connected!");
});

// Get all plots
app.get("/plots", (req, res) => {
  db.query("SELECT * FROM plots ORDER BY id", (err, results) => {
    if (err) return res.status(500).json({ error: err });
    res.json(results);
  });
});

// Get single plot
app.get("/plots/:id", (req, res) => {
  db.query("SELECT * FROM plots WHERE id = ?", [req.params.id], (err, results) => {
    if (err) return res.status(500).json({ error: err });
    if (results.length === 0) return res.status(404).json({ message: "Plot not found" });
    res.json(results[0]);
  });
});

// Update plot
app.put("/plots/:id", (req, res) => {
  const { sold, note } = req.body;
  db.query("UPDATE plots SET sold = ?, note = ? WHERE id = ?", [sold, note, req.params.id], (err) => {
    if (err) return res.status(500).json({ error: err });
    res.json({ message: "✅ Plot updated successfully" });
  });
});

// Serve pages
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});
app.get("/admin", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "admin.html"));
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
SERVER_EOF
