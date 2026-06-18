const express = require("express");
const { sql, getPool } = require("../db/pool");

const router = express.Router();

/**
 * GET /api/menu
 * Returns all available menu items, optionally filtered by category.
 */
router.get("/", async (req, res) => {
  try {
    const pool = await getPool();
    const { category } = req.query;

    const request = pool.request();
    let query = `
      SELECT
        Id AS id,
        Name AS name,
        Description AS description,
        CAST(Price AS FLOAT) AS price,
        Category AS category
      FROM SouthernMenuItems
      WHERE IsAvailable = 1
    `;

    if (category) {
      request.input("Category", sql.NVarChar(50), category);
      query += " AND Category = @Category";
    }

    query += " ORDER BY Category, Name";

    const result = await request.query(query);
    res.json(result.recordset);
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

    const pool = await getPool();
    const result = await pool
      .request()
      .input("Id", sql.Int, id)
      .query(
        `SELECT
          Id AS id,
          Name AS name,
          Description AS description,
          CAST(Price AS FLOAT) AS price,
          Category AS category
        FROM SouthernMenuItems
        WHERE Id = @Id AND IsAvailable = 1`
      );

    if (result.recordset.length === 0) {
      return res.status(404).json({ error: "Menu item not found." });
    }

    res.json(result.recordset[0]);
  } catch (err) {
    console.error("GET /api/menu/:id failed:", err.message);
    res.status(500).json({ error: "Could not load menu item." });
  }
});

module.exports = router;
