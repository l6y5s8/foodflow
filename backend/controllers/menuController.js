const { getPool, sql } = require('../config/db');

async function getAll(req, res) {
  const { search = '', category = '', page = 1 } = req.query;
  const limit = 12;
  const offset = (parseInt(page) - 1) * limit;

  try {
    const pool = await getPool();
    const result = await pool
      .request()
      .input('search', sql.NVarChar, search)
      .input('category', sql.NVarChar, category)
      .input('offset', sql.Int, offset)
      .input('limit', sql.Int, limit)
      .query(`
        SELECT m.*, r.name AS restaurant_name, r.cuisine_type
        FROM MenuItems m
        JOIN Restaurants r ON m.restaurant_id = r.id
        WHERE m.is_active = 1
          AND (@search = '' OR m.name LIKE '%' + @search + '%')
          AND (@category = '' OR m.category = @category)
        ORDER BY m.created_at DESC
        OFFSET @offset ROWS FETCH NEXT @limit ROWS ONLY;

        SELECT COUNT(*) AS total FROM MenuItems m
        WHERE m.is_active = 1
          AND (@search = '' OR m.name LIKE '%' + @search + '%')
          AND (@category = '' OR m.category = @category);
      `);

    res.json({
      items: result.recordsets[0],
      total: result.recordsets[1][0].total,
      page: parseInt(page),
      totalPages: Math.ceil(result.recordsets[1][0].total / limit),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
}

async function getOne(req, res) {
  try {
    const pool = await getPool();
    const result = await pool
      .request()
      .input('id', sql.Int, req.params.id)
      .query(`
        SELECT m.*, r.name AS restaurant_name, r.cuisine_type
        FROM MenuItems m
        JOIN Restaurants r ON m.restaurant_id = r.id
        WHERE m.id = @id AND m.is_active = 1
      `);

    if (!result.recordset[0]) return res.status(404).json({ message: 'Item not found' });
    res.json(result.recordset[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
}

async function create(req, res) {
  const { restaurant_id, name, description, price, stock, image_url, category } = req.body;
  try {
    const pool = await getPool();
    const result = await pool
      .request()
      .input('restaurant_id', sql.Int, restaurant_id)
      .input('name', sql.NVarChar, name)
      .input('description', sql.NVarChar, description)
      .input('price', sql.Decimal(10, 2), price)
      .input('stock', sql.Int, stock || 100)
      .input('image_url', sql.NVarChar, image_url || null)
      .input('category', sql.NVarChar, category)
      .query(`
        INSERT INTO MenuItems (restaurant_id, name, description, price, stock, image_url, category)
        OUTPUT INSERTED.*
        VALUES (@restaurant_id, @name, @description, @price, @stock, @image_url, @category)
      `);

    res.status(201).json(result.recordset[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
}

async function update(req, res) {
  const { name, description, price, stock, image_url, category, is_active } = req.body;
  try {
    const pool = await getPool();
    const result = await pool
      .request()
      .input('id', sql.Int, req.params.id)
      .input('name', sql.NVarChar, name)
      .input('description', sql.NVarChar, description)
      .input('price', sql.Decimal(10, 2), price)
      .input('stock', sql.Int, stock)
      .input('image_url', sql.NVarChar, image_url || null)
      .input('category', sql.NVarChar, category)
      .input('is_active', sql.Bit, is_active !== undefined ? is_active : 1)
      .query(`
        UPDATE MenuItems
        SET name=@name, description=@description, price=@price, stock=@stock,
            image_url=@image_url, category=@category, is_active=@is_active
        OUTPUT INSERTED.*
        WHERE id = @id
      `);

    if (!result.recordset[0]) return res.status(404).json({ message: 'Item not found' });
    res.json(result.recordset[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
}

module.exports = { getAll, getOne, create, update };
