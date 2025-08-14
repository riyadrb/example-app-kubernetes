const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

// MySQL connection
const db = mysql.createPool({
  host: process.env.DB_HOST || "mysql_db",
  user: process.env.DB_USER || "appuser",
  password: process.env.DB_PASSWORD || "password",
  database: process.env.DB_NAME || "testdb",
});


// Create table if not exists
db.query(
  `CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255),
    email VARCHAR(255),
    phone VARCHAR(20)
  )`,
  (err) => {
    if (err) console.log(err);
    else console.log("Table created/already exists.");
  }
);

// Routes
app.get("/users", (req, res) => {
  db.query("SELECT * FROM users", (err, results) => {
    if (err) res.status(500).send(err);
    else res.json(results);
  });
});

app.post("/users", (req, res) => {
  const { name, email, phone } = req.body;
  db.query(
    "INSERT INTO users (name, email, phone) VALUES (?, ?, ?)",
    [name, email, phone],
    (err, results) => {
      if (err) res.status(500).send(err);
      else res.json({ id: results.insertId, name, email, phone });
    }
  );
});


// Edit user (update)
app.put("/users/:id", (req, res) => {
  const { id } = req.params;
  const { name, email, phone } = req.body;
  db.query(
    "UPDATE users SET name = ?, email = ?, phone = ? WHERE id = ?",
    [name, email, phone, id],
    (err, results) => {
      if (err) res.status(500).send(err);
      else res.json({ id, name, email, phone });
    }
  );
});

// Delete user
app.delete("/users/:id", (req, res) => {
  const { id } = req.params;
  db.query(
    "DELETE FROM users WHERE id = ?",
    [id],
    (err, results) => {
      if (err) res.status(500).send(err);
      else res.json({ success: true });
    }
  );
});



app.listen(5000, () => {
  console.log("Backend running on port 5000");
});
