// Run with: npm run seed
// Creates the Southern Spice tables and inserts the demo menu.
require("dotenv").config();
const { sql, getPool } = require("./pool");

const items = [
  {
    name: "Masala Dosa",
    description: "Crisp rice crepe filled with spiced potatoes, served with chutneys and sambar.",
    price: 11.99,
    category: "Tiffins",
  },
  {
    name: "Plain Dosa",
    description: "Thin crisp dosa served with coconut chutney, tomato chutney, and sambar.",
    price: 9.99,
    category: "Tiffins",
  },
  {
    name: "Idli Vada Combo",
    description: "Soft steamed idlis and a golden lentil vada with warm sambar.",
    price: 9.99,
    category: "Tiffins",
  },
  {
    name: "Medu Vada",
    description: "Crispy lentil doughnuts with a fluffy center, served with chutney and sambar.",
    price: 7.99,
    category: "Tiffins",
  },
  {
    name: "Chicken 65",
    description: "Crispy fried chicken tossed with curry leaves, chilies, and house spice blend.",
    price: 13.49,
    category: "Starters",
  },
  {
    name: "Gobi Manchurian",
    description: "Crispy cauliflower tossed in a tangy Indo-Chinese sauce.",
    price: 11.99,
    category: "Starters",
  },
  {
    name: "Chicken Dum Biryani",
    description: "Dum-cooked basmati rice with marinated chicken, fried onions, mint, and raita.",
    price: 16.99,
    category: "Biryanis",
  },
  {
    name: "Vegetable Biryani",
    description: "Basmati rice layered with vegetables, saffron, mint, and warm biryani spices.",
    price: 13.99,
    category: "Biryanis",
  },
  {
    name: "Mutton Biryani",
    description: "Slow-cooked mutton with fragrant rice, fried onions, herbs, and salan.",
    price: 18.99,
    category: "Biryanis",
  },
  {
    name: "Paneer Butter Masala",
    description: "Paneer simmered in a rich tomato butter sauce with basmati rice.",
    price: 14.99,
    category: "Curries",
  },
  {
    name: "Chicken Chettinad",
    description: "Peppery South Indian chicken curry with coconut, fennel, and roasted spices.",
    price: 15.99,
    category: "Curries",
  },
  {
    name: "Chana Masala",
    description: "Chickpeas cooked in onion tomato masala with ginger and house spices.",
    price: 12.99,
    category: "Curries",
  },
  {
    name: "Garlic Naan",
    description: "Soft tandoor-style naan brushed with garlic butter and cilantro.",
    price: 3.99,
    category: "Breads",
  },
  {
    name: "Mango Lassi",
    description: "Cold yogurt drink blended with mango and a touch of cardamom.",
    price: 4.99,
    category: "Drinks",
  },
  {
    name: "Gulab Jamun",
    description: "Warm milk dumplings soaked in cardamom rose syrup.",
    price: 5.99,
    category: "Desserts",
  },
];

async function seed() {
  const pool = await getPool();

  await pool.request().batch(`
    IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'SouthernMenuItems')
    BEGIN
      CREATE TABLE SouthernMenuItems (
        Id            INT IDENTITY(1,1) PRIMARY KEY,
        Name          NVARCHAR(100)   NOT NULL,
        Description   NVARCHAR(500)   NULL,
        Price         DECIMAL(6,2)    NOT NULL,
        Category      NVARCHAR(50)    NOT NULL,
        IsAvailable   BIT             NOT NULL DEFAULT 1,
        CreatedAt     DATETIME2       NOT NULL DEFAULT SYSUTCDATETIME()
      );
    END;

    IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'SouthernOrders')
    BEGIN
      CREATE TABLE SouthernOrders (
        Id           INT IDENTITY(1,1) PRIMARY KEY,
        CustomerName NVARCHAR(100)   NOT NULL,
        Phone        NVARCHAR(30)    NOT NULL,
        PickupTime   NVARCHAR(30)    NOT NULL,
        Notes        NVARCHAR(1000)  NULL,
        Subtotal     DECIMAL(8,2)    NOT NULL,
        Tax          DECIMAL(8,2)    NOT NULL,
        Total        DECIMAL(8,2)    NOT NULL,
        Status       NVARCHAR(30)    NOT NULL DEFAULT 'received',
        CreatedAt    DATETIME2       NOT NULL DEFAULT SYSUTCDATETIME()
      );
    END;

    IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'SouthernOrderItems')
    BEGIN
      CREATE TABLE SouthernOrderItems (
        Id          INT IDENTITY(1,1) PRIMARY KEY,
        OrderId     INT             NOT NULL,
        MenuItemId  INT             NOT NULL,
        ItemName    NVARCHAR(100)   NOT NULL,
        Quantity    INT             NOT NULL,
        UnitPrice   DECIMAL(6,2)    NOT NULL,
        LineTotal   DECIMAL(8,2)    NOT NULL,
        CONSTRAINT FK_SouthernOrderItems_SouthernOrders
          FOREIGN KEY (OrderId) REFERENCES SouthernOrders(Id),
        CONSTRAINT FK_SouthernOrderItems_SouthernMenuItems
          FOREIGN KEY (MenuItemId) REFERENCES SouthernMenuItems(Id)
      );
    END;
  `);

  for (const item of items) {
    await pool
      .request()
      .input("Name", sql.NVarChar(100), item.name)
      .input("Description", sql.NVarChar(500), item.description)
      .input("Price", sql.Decimal(6, 2), item.price)
      .input("Category", sql.NVarChar(50), item.category)
      .query(`
        IF EXISTS (SELECT 1 FROM SouthernMenuItems WHERE Name = @Name)
        BEGIN
          UPDATE SouthernMenuItems
          SET Description = @Description,
              Price = @Price,
              Category = @Category,
              IsAvailable = 1
          WHERE Name = @Name;
        END
        ELSE
        BEGIN
          INSERT INTO SouthernMenuItems (Name, Description, Price, Category)
          VALUES (@Name, @Description, @Price, @Category);
        END
      `);
  }

  console.log(`Seeded ${items.length} Southern Spice menu items.`);
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed failed:", err.message);
  process.exit(1);
});
