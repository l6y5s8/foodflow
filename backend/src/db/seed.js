// Run with: npm run seed
// Creates MongoDB indexes and inserts the demo menu.
require("dotenv").config();
const { getDb } = require("./mongo");

const items = [
  {
    id: 1,
    name: "Masala Dosa",
    description: "Crisp rice crepe filled with spiced potatoes, served with chutneys and sambar.",
    price: 11.99,
    category: "Tiffins",
  },
  {
    id: 2,
    name: "Plain Dosa",
    description: "Thin crisp dosa served with coconut chutney, tomato chutney, and sambar.",
    price: 9.99,
    category: "Tiffins",
  },
  {
    id: 3,
    name: "Idli Vada Combo",
    description: "Soft steamed idlis and a golden lentil vada with warm sambar.",
    price: 9.99,
    category: "Tiffins",
  },
  {
    id: 4,
    name: "Medu Vada",
    description: "Crispy lentil doughnuts with a fluffy center, served with chutney and sambar.",
    price: 7.99,
    category: "Tiffins",
  },
  {
    id: 5,
    name: "Chicken 65",
    description: "Crispy fried chicken tossed with curry leaves, chilies, and house spice blend.",
    price: 13.49,
    category: "Starters",
  },
  {
    id: 6,
    name: "Gobi Manchurian",
    description: "Crispy cauliflower tossed in a tangy Indo-Chinese sauce.",
    price: 11.99,
    category: "Starters",
  },
  {
    id: 7,
    name: "Chicken Dum Biryani",
    description: "Dum-cooked basmati rice with marinated chicken, fried onions, mint, and raita.",
    price: 16.99,
    category: "Biryanis",
  },
  {
    id: 8,
    name: "Vegetable Biryani",
    description: "Basmati rice layered with vegetables, saffron, mint, and warm biryani spices.",
    price: 13.99,
    category: "Biryanis",
  },
  {
    id: 9,
    name: "Mutton Biryani",
    description: "Slow-cooked mutton with fragrant rice, fried onions, herbs, and salan.",
    price: 18.99,
    category: "Biryanis",
  },
  {
    id: 10,
    name: "Paneer Butter Masala",
    description: "Paneer simmered in a rich tomato butter sauce with basmati rice.",
    price: 14.99,
    category: "Curries",
  },
  {
    id: 11,
    name: "Chicken Chettinad",
    description: "Peppery South Indian chicken curry with coconut, fennel, and roasted spices.",
    price: 15.99,
    category: "Curries",
  },
  {
    id: 12,
    name: "Chana Masala",
    description: "Chickpeas cooked in onion tomato masala with ginger and house spices.",
    price: 12.99,
    category: "Curries",
  },
  {
    id: 13,
    name: "Garlic Naan",
    description: "Soft tandoor-style naan brushed with garlic butter and cilantro.",
    price: 3.99,
    category: "Breads",
  },
  {
    id: 14,
    name: "Mango Lassi",
    description: "Cold yogurt drink blended with mango and a touch of cardamom.",
    price: 4.99,
    category: "Drinks",
  },
  {
    id: 15,
    name: "Gulab Jamun",
    description: "Warm milk dumplings soaked in cardamom rose syrup.",
    price: 5.99,
    category: "Desserts",
  },
];

async function seed() {
  const db = await getDb();

  await Promise.all([
    db.collection("menuItems").createIndex({ id: 1 }, { unique: true }),
    db.collection("menuItems").createIndex({ category: 1, name: 1 }),
    db.collection("orders").createIndex({ id: 1 }, { unique: true }),
    db.collection("orders").createIndex({ createdAt: -1 }),
    db.collection("contactMessages").createIndex({ createdAt: -1 }),
  ]);

  for (const item of items) {
    await db.collection("menuItems").updateOne(
      { id: item.id },
      {
        $set: {
          ...item,
          isAvailable: true,
          updatedAt: new Date(),
        },
        $setOnInsert: {
          createdAt: new Date(),
        },
      },
      { upsert: true }
    );
  }

  await db.collection("counters").updateOne(
    { _id: "orders" },
    { $max: { value: 1000 } },
    { upsert: true }
  );

  console.log(`Seeded ${items.length} Southern Spice menu items.`);
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed failed:", err.message);
  process.exit(1);
});
