const { getPool, sql } = require('../config/db');

async function getCart(req, res) {
  try {
    const pool = await getPool();
    const result = await pool
      .request()
      .input('user_id', sql.Int, req.user.id)
      .query(`
        SELECT c.id, c.quantity, c.added_at,
               m.id AS menu_item_id, m.name, m.description, m.price, m.image_url, m.stock,
               r.id AS restaurant_id, r.name AS restaurant_name
        FROM CartItems c
        JOIN MenuItems m ON c.menu_item_id = m.id
        JOIN Restaurants r ON m.restaurant_id = r.id
        WHERE c.user_id = @user_id
        ORDER BY c.added_at DESC
      `);

    res.json(result.recordset);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
}

async function addItem(req, res) {
  const { menu_item_id, quantity = 1 } = req.body;
  try {
    const pool = await getPool();

    // Check stock
    const item = await pool
      .request()
      .input('id', sql.Int, menu_item_id)
      .query('SELECT stock FROM MenuItems WHERE id = @id AND is_active = 1');

    if (!item.recordset[0]) return res.status(404).json({ message: 'Item not found' });
    if (item.recordset[0].stock < quantity)
      return res.status(400).json({ message: 'Insufficient stock' });

    // Upsert cart item
    const existing = await pool
      .request()
      .input('user_id', sql.Int, req.user.id)
      .input('menu_item_id', sql.Int, menu_item_id)
      .query('SELECT id, quantity FROM CartItems WHERE user_id=@user_id AND menu_item_id=@menu_item_id');

    if (existing.recordset[0]) {
      const newQty = existing.recordset[0].quantity + parseInt(quantity);
      await pool
        .request()
        .input('id', sql.Int, existing.recordset[0].id)
        .input('quantity', sql.Int, newQty)
        .query('UPDATE CartItems SET quantity=@quantity WHERE id=@id');
    } else {
      await pool
        .request()
        .input('user_id', sql.Int, req.user.id)
        .input('menu_item_id', sql.Int, menu_item_id)
        .input('quantity', sql.Int, quantity)
        .query('INSERT INTO CartItems (user_id, menu_item_id, quantity) VALUES (@user_id, @menu_item_id, @quantity)');
    }

    res.status(201).json({ message: 'Added to cart' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
}

async function updateItem(req, res) {
  const { quantity } = req.body;
  try {
    const pool = await getPool();
    await pool
      .request()
      .input('id', sql.Int, req.params.itemId)
      .input('user_id', sql.Int, req.user.id)
      .input('quantity', sql.Int, quantity)
      .query('UPDATE CartItems SET quantity=@quantity WHERE id=@id AND user_id=@user_id');

    res.json({ message: 'Updated' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
}

async function removeItem(req, res) {
  try {
    const pool = await getPool();
    await pool
      .request()
      .input('id', sql.Int, req.params.itemId)
      .input('user_id', sql.Int, req.user.id)
      .query('DELETE FROM CartItems WHERE id=@id AND user_id=@user_id');

    res.json({ message: 'Removed' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
}

async function clearCart(req, res) {
  try {
    const pool = await getPool();
    await pool
      .request()
      .input('user_id', sql.Int, req.user.id)
      .query('DELETE FROM CartItems WHERE user_id=@user_id');

    res.json({ message: 'Cart cleared' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
}

module.exports = { getCart, addItem, updateItem, removeItem, clearCart };
