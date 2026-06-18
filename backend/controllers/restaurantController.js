const { getPool, sql } = require('../config/db');

async function getAll(req, res) {
  const { search = '', cuisine = '', page = 1 } = req.query;
  const limit = 12;
  const offset = (parseInt(page) - 1) * limit;

  try {
    const pool = await getPool();
    let query = `
      SELECT id, name, description, cuisine_type, image_url, is_active, created_at
      FROM Restaurants
      WHERE is_active = 1
        AND (@search = '' OR name LIKE '%' + @search + '%' OR description LIKE '%' + @search + '%')
        AND (@cuisine = '' OR cuisine_type = @cuisine)
      ORDER BY created_at DESC
      OFFSET @offset ROWS FETCH NEXT @limit ROWS ONLY;

      SELECT COUNT(*) AS total FROM Restaurants
      WHERE is_active = 1
        AND (@search = '' OR name LIKE '%' + @search + '%' OR description LIKE '%' + @search + '%')
        AND (@cuisine = '' OR cuisine_type = @cuisine);
    `;

    const result = await pool
      .request()
      .input('search', sql.NVarChar, search)
      .input('cuisine', sql.NVarChar, cuisine)
      .input('offset', sql.Int, offset)
      .input('limit', sql.Int, limit)
      .query(query);

    res.json({
      restaurants: result.recordsets[0],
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
      .query('SELECT * FROM Restaurants WHERE id = @id AND is_active = 1');

    if (!result.recordset[0]) return res.status(404).json({ message: 'Restaurant not found' });
    res.json(result.recordset[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
}

async function getMenu(req, res) {
  try {
    const pool = await getPool();
    const result = await pool
      .request()
      .input('id', sql.Int, req.params.id)
      .query('SELECT * FROM MenuItems WHERE restaurant_id = @id AND is_active = 1 ORDER BY category, name');

    res.json(result.recordset);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
}

module.exports = { getAll, getOne, getMenu };
