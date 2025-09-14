import express from "express";
import cors from "cors";
import sqlite3 from "sqlite3";
import { open } from "sqlite";
import QRCode from "qrcode";

const app = express();
app.use(express.json());
app.use(cors());

// init db
let db;
(async () => {
  db = await open({
    filename: "./wallet.db",
    driver: sqlite3.Database
  });

  await db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT,
      main_balance INTEGER
    );
  `);

  await db.exec(`
    CREATE TABLE IF NOT EXISTS pockets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      balance INTEGER,
      qr_code TEXT,
      FOREIGN KEY(user_id) REFERENCES users(id)
    );
  `);
})();

// create user
app.post("/user", async (req, res) => {
  const { name } = req.body;
  const result = await db.run("INSERT INTO users (name, main_balance) VALUES (?, ?)", [name, 1000]);
  res.json({ id: result.lastID, name, main_balance: 1000 });
});

// create pocket
app.post("/user/:id/pocket", async (req, res) => {
  const { id } = req.params;
  const qrString = `pay-to-pocket-${Date.now()}`;
  const qrCode = await QRCode.toDataURL(qrString);

  const result = await db.run("INSERT INTO pockets (user_id, balance, qr_code) VALUES (?, ?, ?)", [id, 0, qrCode]);
  res.json({ pocket_id: result.lastID, qr_code: qrCode, balance: 0 });
});

// simulate payment
app.post("/pocket/:id/pay", async (req, res) => {
  const { id } = req.params;
  const { amount } = req.body;

  await db.run("UPDATE pockets SET balance = balance + ? WHERE id = ?", [amount, id]);
  const pocket = await db.get("SELECT * FROM pockets WHERE id = ?", [id]);
  res.json(pocket);
});

// withdraw from pocket
app.post("/pocket/:id/withdraw", async (req, res) => {
  const { id } = req.params;
  const { amount } = req.body;

  const pocket = await db.get("SELECT * FROM pockets WHERE id = ?", [id]);
  if (!pocket || pocket.balance < amount) {
    return res.status(400).json({ error: "Insufficient funds" });
  }

  await db.run("UPDATE pockets SET balance = balance - ? WHERE id = ?", [amount, id]);
  await db.run("UPDATE users SET main_balance = main_balance + ? WHERE id = ?", [amount, pocket.user_id]);

  const updatedPocket = await db.get("SELECT * FROM pockets WHERE id = ?", [id]);
  const user = await db.get("SELECT * FROM users WHERE id = ?", [pocket.user_id]);

  res.json({ pocket: updatedPocket, user });
});


// get user info with pockets
app.get("/user/:id", async (req, res) => {
  const { id } = req.params;
  const user = await db.get("SELECT * FROM users WHERE id = ?", [id]);
  if (!user) return res.status(404).json({ error: "User not found" });

  const pockets = await db.all("SELECT * FROM pockets WHERE user_id = ?", [id]);
  res.json({ user, pockets });
});

// get pocket info
app.get("/pocket/:id", async (req, res) => {
  const { id } = req.params;
  const pocket = await db.get("SELECT * FROM pockets WHERE id = ?", [id]);
  if (!pocket) return res.status(404).json({ error: "Pocket not found" });

  res.json(pocket);
});

app.listen(3000, () => console.log("Server running on http://localhost:3000"));
