const express = require("express");
const { getDb } = require("../db/mongo");

const router = express.Router();

/**
 * GET /api/menu
 * Returns all available menu items, optionally filtered by category.
 */
router.get("/", async (req, res) => {
  try {
    const db = await getDb();
    const { category } = req.query;

    const filter = { isAvailable: true };
    if (category) filter.category = category;

    const items = await db
      .collection("menuItems")
      .find(filter, { projection: { _id: 0 } })
      .sort({ category: 1, name: 1 })
      .toArray();

    res.json(items);
  } catch (err) {
    console.error("GET /api/menu failed:", err.message);
    res.status(500).json({ error: "Could not load menu items." });
  }
});

/**
 * GET /api/menu/:id
 * Returns a single menu item by id.
 */
router.get("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return res.status(400).json({ error: "Invalid menu item id." });
    }

    const db = await getDb();
    const item = await db
      .collection("menuItems")
      .findOne({ id, isAvailable: true }, { projection: { _id: 0 } });

    if (!item) {
      return res.status(404).json({ error: "Menu item not found." });
    }

    res.json(item);
  } catch (err) {
    console.error("GET /api/menu/:id failed:", err.message);
    res.status(500).json({ error: "Could not load menu item." });
  }
});

module.exports = router;
