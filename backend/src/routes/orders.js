const express = require("express");
const { sql, getPool } = require("../db/pool");

const router = express.Router();

function roundMoney(value) {
  return Math.round(Number(value) * 100) / 100;
}

router.post("/", async (req, res) => {
  const { customerName, phone, pickupTime, notes, items } = req.body;

  if (!customerName || !phone || !pickupTime) {
    return res.status(400).json({ error: "Name, phone, and pickup time are required." });
  }

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: "Order must include at least one item." });
  }

  const cleanedItems = items.map((item) => ({
    id: Number(item.id),
    quantity: Number(item.quantity),
  }));

  if (cleanedItems.some((item) => !Number.isInteger(item.id) || !Number.isInteger(item.quantity) || item.quantity < 1)) {
    return res.status(400).json({ error: "Order items are invalid." });
  }

  const pool = await getPool();
  const transaction = new sql.Transaction(pool);

  try {
    await transaction.begin();

    const menuIds = cleanedItems.map((item) => item.id);
    const itemLookup = new Map(cleanedItems.map((item) => [item.id, item.quantity]));

    const menuRequest = new sql.Request(transaction);
    menuIds.forEach((id, index) => {
      menuRequest.input(`id${index}`, sql.Int, id);
    });

    const menuResult = await menuRequest.query(`
      SELECT
        Id AS id,
        Name AS name,
        CAST(Price AS FLOAT) AS price
      FROM SouthernMenuItems
      WHERE IsAvailable = 1
        AND Id IN (${menuIds.map((_, index) => `@id${index}`).join(", ")})
    `);

    if (menuResult.recordset.length !== menuIds.length) {
      await transaction.rollback();
      return res.status(400).json({ error: "One or more menu items are not available." });
    }

    const orderLines = menuResult.recordset.map((menuItem) => {
      const quantity = itemLookup.get(menuItem.id);
      const unitPrice = roundMoney(menuItem.price);
      return {
        ...menuItem,
        quantity,
        unitPrice,
        lineTotal: roundMoney(unitPrice * quantity),
      };
    });

    const subtotal = roundMoney(orderLines.reduce((sum, item) => sum + item.lineTotal, 0));
    const tax = roundMoney(subtotal * 0.1);
    const total = roundMoney(subtotal + tax);

    const orderRequest = new sql.Request(transaction);
    const orderResult = await orderRequest
      .input("CustomerName", sql.NVarChar(100), customerName)
      .input("Phone", sql.NVarChar(30), phone)
      .input("PickupTime", sql.NVarChar(30), pickupTime)
      .input("Notes", sql.NVarChar(1000), notes || null)
      .input("Subtotal", sql.Decimal(8, 2), subtotal)
      .input("Tax", sql.Decimal(8, 2), tax)
      .input("Total", sql.Decimal(8, 2), total)
      .query(`
        INSERT INTO SouthernOrders (CustomerName, Phone, PickupTime, Notes, Subtotal, Tax, Total)
        OUTPUT INSERTED.Id AS id, INSERTED.CreatedAt AS createdAt
        VALUES (@CustomerName, @Phone, @PickupTime, @Notes, @Subtotal, @Tax, @Total)
      `);

    const order = orderResult.recordset[0];

    for (const item of orderLines) {
      await new sql.Request(transaction)
        .input("OrderId", sql.Int, order.id)
        .input("MenuItemId", sql.Int, item.id)
        .input("ItemName", sql.NVarChar(100), item.name)
        .input("Quantity", sql.Int, item.quantity)
        .input("UnitPrice", sql.Decimal(6, 2), item.unitPrice)
        .input("LineTotal", sql.Decimal(8, 2), item.lineTotal)
        .query(`
          INSERT INTO SouthernOrderItems (OrderId, MenuItemId, ItemName, Quantity, UnitPrice, LineTotal)
          VALUES (@OrderId, @MenuItemId, @ItemName, @Quantity, @UnitPrice, @LineTotal)
        `);
    }

    await transaction.commit();

    res.status(201).json({
      id: order.id,
      customerName,
      pickupTime,
      subtotal,
      tax,
      total,
      items: orderLines,
      createdAt: order.createdAt,
    });
  } catch (err) {
    try {
      await transaction.rollback();
    } catch {
      // Ignore rollback errors so the original error can be returned.
    }

    console.error("POST /api/orders failed:", err.message);
    res.status(500).json({ error: "Could not place order." });
  }
});

router.get("/", async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query(`
      SELECT TOP 25
        Id AS id,
        CustomerName AS customerName,
        Phone AS phone,
        PickupTime AS pickupTime,
        Status AS status,
        CAST(Total AS FLOAT) AS total,
        CreatedAt AS createdAt
      FROM SouthernOrders
      ORDER BY CreatedAt DESC
    `);

    res.json(result.recordset);
  } catch (err) {
    console.error("GET /api/orders failed:", err.message);
    res.status(500).json({ error: "Could not load orders." });
  }
});

module.exports = router;
