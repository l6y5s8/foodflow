const express = require("express");
const { sql, getPool } = require("../db/pool");

const router = express.Router();

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * POST /api/contact
 * Body: { name, email, message }
 * Saves a contact message to the ContactMessages table.
 */
router.post("/", async (req, res) => {
  try {
    const { name, email, message } = req.body || {};

    if (!name || !email || !message) {
      return res.status(400).json({ error: "Name, email, and message are all required." });
    }
    if (typeof name !== "string" || name.length > 100) {
      return res.status(400).json({ error: "Name must be text under 100 characters." });
    }
    if (typeof email !== "string" || !EMAIL_RE.test(email) || email.length > 255) {
      return res.status(400).json({ error: "Please provide a valid email address." });
    }
    if (typeof message !== "string" || message.length > 2000) {
      return res.status(400).json({ error: "Message must be under 2000 characters." });
    }

    const pool = await getPool();
    await pool
      .request()
      .input("Name", sql.NVarChar(100), name)
      .input("Email", sql.NVarChar(255), email)
      .input("Message", sql.NVarChar(2000), message)
      .query(
        `INSERT INTO ContactMessages (Name, Email, Message)
         VALUES (@Name, @Email, @Message)`
      );

    res.status(201).json({ message: "Thanks — your message has been received." });
  } catch (err) {
    console.error("POST /api/contact failed:", err.message);
    res.status(500).json({ error: "Could not save your message. Please try again." });
  }
});

module.exports = router;
