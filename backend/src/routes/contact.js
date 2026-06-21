const express = require("express");
const { getDb } = require("../db/mongo");

const router = express.Router();

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * POST /api/contact
 * Body: { name, email, message }
 * Saves a contact message to MongoDB.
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

    const db = await getDb();
    await db.collection("contactMessages").insertOne({
      name,
      email,
      message,
      createdAt: new Date(),
    });

    res.status(201).json({ message: "Thanks — your message has been received." });
  } catch (err) {
    console.error("POST /api/contact failed:", err.message);
    res.status(500).json({ error: "Could not save your message. Please try again." });
  }
});

module.exports = router;
