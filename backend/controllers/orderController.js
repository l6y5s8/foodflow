const { getPool, sql } = require('../config/db');

async function placeOrder(req, res) {
  const { delivery_address, delivery_city, delivery_zip } = req.body;
  if (!delivery_address || !delivery_city || !delivery_zip)
    return res.status(400).json({ message: 'Delivery address required' });

  try {
    const pool = await getPool();

    // Get cart
    const cartResult = await pool
      .request()
      .input('user_id', sql.Int, req.user.id)
      .query(`
        SELECT c.id, c.quantity, m.id AS menu_item_id, m.price, m.stock, m.restaurant_id
        FROM CartItems c
        JOIN MenuItems m ON c.menu_item_id = m.id
        WHERE c.user_id = @user_id
      `);

    const cartItems = cartResult.recordset;
    if (!cartItems.length) return res.status(400).json({ message: 'Cart is empty' });

    // Validate stock
    for (const item of cartItems) {
      if (item.stock < item.quantity) {
        return res.status(400).json({ message: `Insufficient stock for item #${item.menu_item_id}` });
      }
    }

    const total = cartItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const restaurant_id = cartItems[0].restaurant_id;

    // Create order
    const orderResult = await pool
      .request()
      .input('user_id', sql.Int, req.user.id)
      .input('restaurant_id', sql.Int, restaurant_id)
      .input('status', sql.NVarChar, 'pending')
      .input('total_amount', sql.Decimal(10, 2), total)
      .input('delivery_address', sql.NVarChar, delivery_address)
      .input('delivery_city', sql.NVarChar, delivery_city)
      .input('delivery_zip', sql.NVarChar, delivery_zip)
      .query(`
        INSERT INTO Orders (user_id, restaurant_id, status, total_amount, delivery_address, delivery_city, delivery_zip)
        OUTPUT INSERTED.id
        VALUES (@user_id, @restaurant_id, @status, @total_amount, @delivery_address, @delivery_city, @delivery_zip)
      `);

    const orderId = orderResult.recordset[0].id;

    // Insert order items and decrement stock
    for (const item of cartItems) {
      await pool
        .request()
        .input('order_id', sql.Int, orderId)
        .input('menu_item_id', sql.Int, item.menu_item_id)
        .input('quantity', sql.Int, item.quantity)
        .input('unit_price', sql.Decimal(10, 2), item.price)
        .query(`
          INSERT INTO OrderItems (order_id, menu_item_id, quantity, unit_price)
          VALUES (@order_id, @menu_item_id, @quantity, @unit_price)
        `);

      await pool
        .request()
        .input('id', sql.Int, item.menu_item_id)
        .input('qty', sql.Int, item.quantity)
        .query('UPDATE MenuItems SET stock = stock - @qty WHERE id = @id');
    }

    // Clear cart
    await pool
      .request()
      .input('user_id', sql.Int, req.user.id)
      .query('DELETE FROM CartItems WHERE user_id = @user_id');

    res.status(201).json({ message: 'Order placed', orderId, total });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
}

async function getOrders(req, res) {
  try {
    const pool = await getPool();
    const result = await pool
      .request()
      .input('user_id', sql.Int, req.user.id)
      .query(`
        SELECT o.*, r.name AS restaurant_name
        FROM Orders o
        JOIN Restaurants r ON o.restaurant_id = r.id
        WHERE o.user_id = @user_id
        ORDER BY o.created_at DESC
      `);

    res.json(result.recordset);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
}

async function getOne(req, res) {
  try {
    const pool = await getPool();
    const orderResult = await pool
      .request()
      .input('id', sql.Int, req.params.id)
      .input('user_id', sql.Int, req.user.id)
      .query(`
        SELECT o.*, r.name AS restaurant_name
        FROM Orders o
        JOIN Restaurants r ON o.restaurant_id = r.id
        WHERE o.id = @id AND o.user_id = @user_id
      `);

    if (!orderResult.recordset[0]) return res.status(404).json({ message: 'Order not found' });

    const itemsResult = await pool
      .request()
      .input('order_id', sql.Int, req.params.id)
      .query(`
        SELECT oi.*, m.name, m.image_url
        FROM OrderItems oi
        JOIN MenuItems m ON oi.menu_item_id = m.id
        WHERE oi.order_id = @order_id
      `);

    res.json({ ...orderResult.recordset[0], items: itemsResult.recordset });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
}

module.exports = { placeOrder, getOrders, getOne };
