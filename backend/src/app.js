const express = require("express");
const cors = require("cors");

const menuRoutes = require("./routes/menu");
const contactRoutes = require("./routes/contact");
const orderRoutes = require("./routes/orders");

function createApp() {
  const app = express();

  const allowedOrigins = (process.env.CORS_ORIGIN || process.env.FRONTEND_URL || "http://localhost:5173")
    .split(",")
    .map((origin) => origin.trim());

  app.use(
    cors({
      origin: allowedOrigins,
    })
  );
  app.use(express.json());

  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  app.use("/api/menu", menuRoutes);
  app.use("/api/contact", contactRoutes);
  app.use("/api/orders", orderRoutes);

  // 404 fallback for unmatched API routes
  app.use("/api", (req, res) => {
    res.status(404).json({ error: "Not found." });
  });

  // Generic error handler (catches anything thrown synchronously in routes)
  app.use((err, req, res, next) => {
    console.error("Unhandled error:", err);
    res.status(500).json({ error: "Something went wrong." });
  });

  return app;
}

module.exports = createApp;
