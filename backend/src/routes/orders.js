const express = require("express");
const { getDb, getNextSequence } = require("../db/mongo");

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

  try {
    const db = await getDb();

    const menuIds = [...new Set(cleanedItems.map((item) => item.id))];
    const itemLookup = new Map(cleanedItems.map((item) => [item.id, item.quantity]));

    const menuItems = await db
      .collection("menuItems")
      .find(
        { id: { $in: menuIds }, isAvailable: true },
        { projection: { _id: 0, id: 1, name: 1, price: 1 } }
      )
      .toArray();

    if (menuItems.length !== menuIds.length) {
      return res.status(400).json({ error: "One or more menu items are not available." });
    }

    const orderLines = menuItems.map((menuItem) => {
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
    const createdAt = new Date();
    const id = await getNextSequence("orders");

    await db.collection("orders").insertOne({
      id,
      customerName,
      phone,
      pickupTime,
      notes: notes || null,
      subtotal,
      tax,
      total,
      status: "received",
      items: orderLines,
      createdAt,
    });

    res.status(201).json({
      id,
      customerName,
      pickupTime,
      subtotal,
      tax,
      total,
      items: orderLines,
      createdAt,
    });
  } catch (err) {
    console.error("POST /api/orders failed:", err.message);
    res.status(500).json({ error: "Could not place order." });
  }
});

router.get("/", async (req, res) => {
  try {
    const db = await getDb();
    const orders = await db
      .collection("orders")
      .find({}, { projection: { _id: 0, items: 0, notes: 0, subtotal: 0, tax: 0 } })
      .sort({ createdAt: -1 })
      .limit(25)
      .toArray();

    res.json(orders);
  } catch (err) {
    console.error("GET /api/orders failed:", err.message);
    res.status(500).json({ error: "Could not load orders." });
  }
});

module.exports = router;
