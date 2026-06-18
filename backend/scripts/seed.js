require('dotenv').config();
const { getPool, sql } = require('../config/db');

const restaurants = [
  { name: 'Bella Italia', description: 'Authentic Italian cuisine made with imported ingredients', cuisine_type: 'Italian', image_url: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800' },
  { name: 'Spice Garden', description: 'Rich and aromatic Indian dishes from every region', cuisine_type: 'Indian', image_url: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=800' },
  { name: 'Dragon Palace', description: 'Traditional Chinese recipes passed down through generations', cuisine_type: 'Chinese', image_url: 'https://images.unsplash.com/photo-1563245372-f21724e3856d?w=800' },
  { name: 'Casa Mexicana', description: 'Bold flavors and fresh ingredients from Mexico', cuisine_type: 'Mexican', image_url: 'https://images.unsplash.com/photo-1504544750208-dc0358e63f7f?w=800' },
  { name: 'The Burger Joint', description: 'Classic American burgers, wings, and comfort food', cuisine_type: 'American', image_url: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800' },
];

const menuItems = [
  // Bella Italia
  [
    { name: 'Bruschetta al Pomodoro', description: 'Toasted bread with fresh tomatoes and basil', price: 9.99, category: 'Starters', image_url: 'https://images.unsplash.com/photo-1572695157366-5e585ab2b69f?w=600' },
    { name: 'Spaghetti Carbonara', description: 'Classic Roman pasta with egg, pecorino, and guanciale', price: 18.99, category: 'Main Course', image_url: 'https://images.unsplash.com/photo-1612874742237-6526221588e3?w=600' },
    { name: 'Margherita Pizza', description: 'San Marzano tomatoes, buffalo mozzarella, fresh basil', price: 16.99, category: 'Main Course', image_url: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=600' },
    { name: 'Tiramisu', description: 'Espresso-soaked ladyfingers with mascarpone cream', price: 8.99, category: 'Desserts', image_url: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=600' },
    { name: 'Limoncello Spritz', description: 'Prosecco with limoncello and soda water', price: 7.99, category: 'Drinks', image_url: 'https://images.unsplash.com/photo-1544145945-f90425340c7e?w=600' },
  ],
  // Spice Garden
  [
    { name: 'Samosa Platter', description: 'Crispy pastries filled with spiced potatoes and peas', price: 8.99, category: 'Starters', image_url: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=600' },
    { name: 'Butter Chicken', description: 'Tender chicken in a rich tomato and cream sauce', price: 19.99, category: 'Main Course', image_url: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=600' },
    { name: 'Lamb Biryani', description: 'Fragrant basmati rice with slow-cooked spiced lamb', price: 22.99, category: 'Main Course', image_url: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=600' },
    { name: 'Gulab Jamun', description: 'Soft milk dumplings soaked in rose-flavored syrup', price: 6.99, category: 'Desserts', image_url: 'https://images.unsplash.com/photo-1666467523619-5ee5c84d23e4?w=600' },
    { name: 'Mango Lassi', description: 'Chilled yogurt drink blended with sweet Alphonso mango', price: 5.99, category: 'Drinks', image_url: 'https://images.unsplash.com/photo-1527661591475-527312dd65f5?w=600' },
  ],
  // Dragon Palace
  [
    { name: 'Spring Rolls', description: 'Crispy rolls with vegetables and glass noodles', price: 7.99, category: 'Starters', image_url: 'https://images.unsplash.com/photo-1617093727343-374698b1b08d?w=600' },
    { name: 'Kung Pao Chicken', description: 'Stir-fried chicken with peanuts, chillies, and vegetables', price: 17.99, category: 'Main Course', image_url: 'https://images.unsplash.com/photo-1525755662778-989d0524087e?w=600' },
    { name: 'Dim Sum Basket', description: 'Steamed dumplings with pork and shrimp', price: 14.99, category: 'Starters', image_url: 'https://images.unsplash.com/photo-1496116218417-1a781b1c416c?w=600' },
    { name: 'Mango Pudding', description: 'Silky mango pudding topped with fresh fruit', price: 6.99, category: 'Desserts', image_url: 'https://images.unsplash.com/photo-1551024601-bec78aea704b?w=600' },
    { name: 'Jasmine Tea', description: 'Traditional Chinese jasmine-scented green tea', price: 4.99, category: 'Drinks', image_url: 'https://images.unsplash.com/photo-1564890369478-c89ca3d9cde9?w=600' },
  ],
  // Casa Mexicana
  [
    { name: 'Guacamole & Chips', description: 'Hand-mashed avocado with lime, cilantro, and jalapeño', price: 9.99, category: 'Starters', image_url: 'https://images.unsplash.com/photo-1548040088-7ee9be2d6d0f?w=600' },
    { name: 'Carne Asada Tacos', description: 'Grilled skirt steak with onion, cilantro, and salsa verde', price: 15.99, category: 'Main Course', image_url: 'https://images.unsplash.com/photo-1551504734-5ee1c4a1479b?w=600' },
    { name: 'Enchiladas Rojas', description: 'Corn tortillas filled with chicken in red chilli sauce', price: 16.99, category: 'Main Course', image_url: 'https://images.unsplash.com/photo-1534352956036-cd81e27dd615?w=600' },
    { name: 'Churros with Chocolate', description: 'Fried dough sticks dusted with cinnamon sugar', price: 7.99, category: 'Desserts', image_url: 'https://images.unsplash.com/photo-1624374053855-39a5a1a41402?w=600' },
    { name: 'Watermelon Agua Fresca', description: 'Fresh watermelon blended with lime and a hint of mint', price: 5.99, category: 'Drinks', image_url: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=600' },
  ],
  // The Burger Joint
  [
    { name: 'Loaded Nachos', description: 'Tortilla chips with cheese, jalapeños, sour cream, and salsa', price: 11.99, category: 'Starters', image_url: 'https://images.unsplash.com/photo-1513456852971-30c0b8199d4d?w=600' },
    { name: 'Classic Smash Burger', description: 'Double smash patties, American cheese, pickles, special sauce', price: 14.99, category: 'Main Course', image_url: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600' },
    { name: 'BBQ Bacon Burger', description: 'Beef patty with crispy bacon, BBQ sauce, and onion rings', price: 16.99, category: 'Main Course', image_url: 'https://images.unsplash.com/photo-1607013251379-e6eecfffe234?w=600' },
    { name: 'NY Cheesecake', description: 'Dense and creamy New York-style cheesecake', price: 7.99, category: 'Desserts', image_url: 'https://images.unsplash.com/photo-1524351199678-941a58a3df50?w=600' },
    { name: 'Craft Root Beer Float', description: 'Vanilla ice cream in house-made root beer', price: 6.99, category: 'Drinks', image_url: 'https://images.unsplash.com/photo-1628191011227-522c7c3f5c6b?w=600' },
  ],
];

async function seed() {
  const pool = await getPool();

  // Clear existing data
  await pool.request().query('DELETE FROM OrderItems');
  await pool.request().query('DELETE FROM Orders');
  await pool.request().query('DELETE FROM CartItems');
  await pool.request().query('DELETE FROM MenuItems');
  await pool.request().query('DELETE FROM Restaurants');

  for (let i = 0; i < restaurants.length; i++) {
    const r = restaurants[i];
    const result = await pool
      .request()
      .input('name', sql.NVarChar, r.name)
      .input('description', sql.NVarChar, r.description)
      .input('cuisine_type', sql.NVarChar, r.cuisine_type)
      .input('image_url', sql.NVarChar, r.image_url)
      .query(`
        INSERT INTO Restaurants (name, description, cuisine_type, image_url)
        OUTPUT INSERTED.id
        VALUES (@name, @description, @cuisine_type, @image_url)
      `);

    const restaurantId = result.recordset[0].id;

    for (const item of menuItems[i]) {
      await pool
        .request()
        .input('restaurant_id', sql.Int, restaurantId)
        .input('name', sql.NVarChar, item.name)
        .input('description', sql.NVarChar, item.description)
        .input('price', sql.Decimal(10, 2), item.price)
        .input('stock', sql.Int, 100)
        .input('image_url', sql.NVarChar, item.image_url)
        .input('category', sql.NVarChar, item.category)
        .query(`
          INSERT INTO MenuItems (restaurant_id, name, description, price, stock, image_url, category)
          VALUES (@restaurant_id, @name, @description, @price, @stock, @image_url, @category)
        `);
    }
  }

  console.log('Seed complete: 5 restaurants, 25 menu items');
  process.exit(0);
}

seed().catch(err => { console.error(err); process.exit(1); });
