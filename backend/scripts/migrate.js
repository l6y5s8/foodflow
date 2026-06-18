require('dotenv').config();
const { getPool, sql } = require('../config/db');

async function migrate() {
  const pool = await getPool();

  await pool.request().query(`
    IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='Users' AND xtype='U')
    CREATE TABLE Users (
      id INT IDENTITY(1,1) PRIMARY KEY,
      name NVARCHAR(255) NOT NULL,
      email NVARCHAR(255) NOT NULL UNIQUE,
      password_hash NVARCHAR(255) NOT NULL,
      role NVARCHAR(50) NOT NULL DEFAULT 'customer',
      created_at DATETIME2 DEFAULT GETDATE()
    );
  `);

  await pool.request().query(`
    IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='Restaurants' AND xtype='U')
    CREATE TABLE Restaurants (
      id INT IDENTITY(1,1) PRIMARY KEY,
      name NVARCHAR(255) NOT NULL,
      description NVARCHAR(1000),
      cuisine_type NVARCHAR(100),
      image_url NVARCHAR(500),
      is_active BIT DEFAULT 1,
      created_at DATETIME2 DEFAULT GETDATE()
    );
  `);

  await pool.request().query(`
    IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='MenuItems' AND xtype='U')
    CREATE TABLE MenuItems (
      id INT IDENTITY(1,1) PRIMARY KEY,
      restaurant_id INT NOT NULL FOREIGN KEY REFERENCES Restaurants(id),
      name NVARCHAR(255) NOT NULL,
      description NVARCHAR(1000),
      price DECIMAL(10,2) NOT NULL,
      stock INT NOT NULL DEFAULT 100,
      image_url NVARCHAR(500),
      category NVARCHAR(100),
      is_active BIT DEFAULT 1,
      created_at DATETIME2 DEFAULT GETDATE()
    );
  `);

  await pool.request().query(`
    IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='CartItems' AND xtype='U')
    CREATE TABLE CartItems (
      id INT IDENTITY(1,1) PRIMARY KEY,
      user_id INT NOT NULL FOREIGN KEY REFERENCES Users(id),
      menu_item_id INT NOT NULL FOREIGN KEY REFERENCES MenuItems(id),
      quantity INT NOT NULL DEFAULT 1,
      added_at DATETIME2 DEFAULT GETDATE()
    );
  `);

  await pool.request().query(`
    IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='Orders' AND xtype='U')
    CREATE TABLE Orders (
      id INT IDENTITY(1,1) PRIMARY KEY,
      user_id INT NOT NULL FOREIGN KEY REFERENCES Users(id),
      restaurant_id INT NOT NULL FOREIGN KEY REFERENCES Restaurants(id),
      status NVARCHAR(50) NOT NULL DEFAULT 'pending',
      total_amount DECIMAL(10,2) NOT NULL,
      delivery_address NVARCHAR(500) NOT NULL,
      delivery_city NVARCHAR(255) NOT NULL,
      delivery_zip NVARCHAR(20) NOT NULL,
      created_at DATETIME2 DEFAULT GETDATE()
    );
  `);

  await pool.request().query(`
    IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='OrderItems' AND xtype='U')
    CREATE TABLE OrderItems (
      id INT IDENTITY(1,1) PRIMARY KEY,
      order_id INT NOT NULL FOREIGN KEY REFERENCES Orders(id),
      menu_item_id INT NOT NULL FOREIGN KEY REFERENCES MenuItems(id),
      quantity INT NOT NULL,
      unit_price DECIMAL(10,2) NOT NULL
    );
  `);

  console.log('Migration complete');
  process.exit(0);
}

migrate().catch(err => { console.error(err); process.exit(1); });
