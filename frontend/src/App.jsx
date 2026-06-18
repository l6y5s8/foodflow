import { useEffect, useMemo, useState } from "react";

const MENU = [
  {
    id: 1,
    name: "Masala Dosa",
    category: "Tiffins",
    price: 11.99,
    description: "Crisp rice crepe filled with spiced potatoes, served with chutneys and sambar.",
    visual: "dosa",
  },
  {
    id: 2,
    name: "Plain Dosa",
    category: "Tiffins",
    price: 9.99,
    description: "Thin crisp dosa served with coconut chutney, tomato chutney, and sambar.",
    visual: "plain-dosa",
  },
  {
    id: 3,
    name: "Idli Vada Combo",
    category: "Tiffins",
    price: 9.99,
    description: "Soft steamed idlis and a golden lentil vada with warm sambar.",
    visual: "idli",
  },
  {
    id: 4,
    name: "Medu Vada",
    category: "Tiffins",
    price: 7.99,
    description: "Crispy lentil doughnuts with a fluffy center, served with chutney and sambar.",
    visual: "vada",
  },
  {
    id: 5,
    name: "Chicken 65",
    category: "Starters",
    price: 13.49,
    description: "Crispy fried chicken tossed with curry leaves, chilies, and house spice blend.",
    visual: "chicken65",
  },
  {
    id: 6,
    name: "Gobi Manchurian",
    category: "Starters",
    price: 11.99,
    description: "Crispy cauliflower tossed in a tangy Indo-Chinese sauce.",
    visual: "gobi",
  },
  {
    id: 7,
    name: "Chicken Dum Biryani",
    category: "Biryanis",
    price: 16.99,
    description: "Dum-cooked basmati rice with marinated chicken, fried onions, mint, and raita.",
    visual: "biryani",
  },
  {
    id: 8,
    name: "Vegetable Biryani",
    category: "Biryanis",
    price: 13.99,
    description: "Basmati rice layered with vegetables, saffron, mint, and warm biryani spices.",
    visual: "veg-biryani",
  },
  {
    id: 9,
    name: "Mutton Biryani",
    category: "Biryanis",
    price: 18.99,
    description: "Slow-cooked mutton with fragrant rice, fried onions, herbs, and salan.",
    visual: "mutton-biryani",
  },
  {
    id: 10,
    name: "Paneer Butter Masala",
    category: "Curries",
    price: 14.99,
    description: "Paneer simmered in a rich tomato butter sauce with basmati rice.",
    visual: "paneer",
  },
  {
    id: 11,
    name: "Chicken Chettinad",
    category: "Curries",
    price: 15.99,
    description: "Peppery South Indian chicken curry with coconut, fennel, and roasted spices.",
    visual: "chicken-curry",
  },
  {
    id: 12,
    name: "Chana Masala",
    category: "Curries",
    price: 12.99,
    description: "Chickpeas cooked in onion tomato masala with ginger and house spices.",
    visual: "chana",
  },
  {
    id: 13,
    name: "Garlic Naan",
    category: "Breads",
    price: 3.99,
    description: "Soft tandoor-style naan brushed with garlic butter and cilantro.",
    visual: "naan",
  },
  {
    id: 14,
    name: "Mango Lassi",
    category: "Drinks",
    price: 4.99,
    description: "Cold yogurt drink blended with mango and a touch of cardamom.",
    visual: "lassi",
  },
  {
    id: 15,
    name: "Gulab Jamun",
    category: "Desserts",
    price: 5.99,
    description: "Warm milk dumplings soaked in cardamom rose syrup.",
    visual: "dessert",
  },
];

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:4000/api";

function money(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(value);
}

export default function App() {
  const [menuItems, setMenuItems] = useState(MENU);
  const [apiStatus, setApiStatus] = useState("Connecting to database menu...");
  const [category, setCategory] = useState("All");
  const [cart, setCart] = useState([]);
  const [order, setOrder] = useState(null);
  const [orderError, setOrderError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [form, setForm] = useState({
    name: "",
    phone: "",
    pickupTime: "ASAP",
    notes: "",
  });

  useEffect(() => {
    let ignore = false;

    async function loadMenu() {
      try {
        const response = await fetch(`${API_BASE_URL}/menu`);
        if (!response.ok) throw new Error("Menu request failed");
        const data = await response.json();
        if (!ignore && Array.isArray(data) && data.length > 0) {
          setMenuItems(data);
          setApiStatus("Menu loaded from database.");
        }
      } catch {
        if (!ignore) {
          setMenuItems(MENU);
          setApiStatus("Using local menu until the backend is running.");
        }
      }
    }

    loadMenu();
    return () => {
      ignore = true;
    };
  }, []);

  const categories = useMemo(() => ["All", ...new Set(menuItems.map((item) => item.category))], [menuItems]);

  const filteredMenu = useMemo(() => {
    if (category === "All") return menuItems;
    return menuItems.filter((item) => item.category === category);
  }, [category, menuItems]);

  const subtotal = cart.reduce((sum, line) => sum + line.price * line.quantity, 0);
  const tax = subtotal * 0.1;
  const total = subtotal + tax;

  function addToCart(item) {
    setOrder(null);
    setOrderError("");
    setCart((current) => {
      const existing = current.find((line) => line.id === item.id);
      if (existing) {
        return current.map((line) =>
          line.id === item.id ? { ...line, quantity: line.quantity + 1 } : line
        );
      }
      return [...current, { ...item, quantity: 1 }];
    });
  }

  function updateQuantity(id, change) {
    setCart((current) =>
      current
        .map((line) => (
          line.id === id ? { ...line, quantity: line.quantity + change } : line
        ))
        .filter((line) => line.quantity > 0)
    );
  }

  async function submitOrder(event) {
    event.preventDefault();
    if (cart.length === 0) return;
    setIsSubmitting(true);
    setOrderError("");

    try {
      const response = await fetch(`${API_BASE_URL}/orders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          customerName: form.name,
          phone: form.phone,
          pickupTime: form.pickupTime,
          notes: form.notes,
          items: cart.map((line) => ({
            id: line.id,
            quantity: line.quantity,
          })),
        }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not place order.");

      setOrder(data);
      setCart([]);
      setForm({ name: "", phone: "", pickupTime: "ASAP", notes: "" });
    } catch (err) {
      setOrderError(err.message || "Could not place order. Make sure the backend is running.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="app">
      <header className="topbar">
        <a className="brand" href="#home" aria-label="Southern Spice home">
          <span className="brand-mark">S</span>
          <span>Southern Spice</span>
        </a>
        <nav>
          <a href="#menu">Menu</a>
          <a href="#order">Order</a>
          <a href="#visit">Visit</a>
        </nav>
      </header>

      <main>
        <section id="home" className="hero">
          <div className="hero-copy">
            <div className="hero-kicker">
              <span>South Indian kitchen</span>
              <span>Pickup orders</span>
            </div>
            <h1>Southern Spice</h1>
            <p className="hero-lead">Dosas, dum biryani, curries, and quick pickup ordering.</p>
            <div className="hero-actions">
              <a className="btn primary" href="#menu">View menu</a>
              <a className="btn ghost" href="#order">Checkout</a>
            </div>
            <div className="hero-stats" aria-label="Restaurant highlights">
              <div><strong>15</strong><span>menu items</span></div>
              <div><strong>10%</strong><span>estimated tax</span></div>
              <div><strong>ASAP</strong><span>pickup option</span></div>
            </div>
          </div>
          <div className="hero-feature" aria-label="Southern Spice menu summary">
            <div className="hero-menu-note">
              <p className="eyebrow">Popular picks</p>
              <h2>Order from a short, simple menu.</h2>
              <ul>
                <li><span>Masala Dosa</span><strong>$11.99</strong></li>
                <li><span>Chicken Dum Biryani</span><strong>$16.99</strong></li>
                <li><span>Paneer Butter Masala</span><strong>$14.99</strong></li>
                <li><span>Mango Lassi</span><strong>$4.99</strong></li>
              </ul>
            </div>
          </div>
        </section>

        <section className="info-strip" id="visit">
          <div>
            <strong>Pickup hours</strong>
            <span>Tue-Sun, 11:00 AM - 9:00 PM</span>
          </div>
          <div>
            <strong>Location</strong>
            <span>Washington area</span>
          </div>
          <div>
            <strong>Order style</strong>
            <span>Pickup demo, no payment required</span>
          </div>
        </section>

        <section id="menu" className="section menu-section">
          <div className="section-head">
            <p className="eyebrow">Limited menu</p>
            <h2>Customer favorites</h2>
            <p>A small restaurant menu with enough choices to feel real, but still simple for the demo.</p>
            <span className="api-status">{apiStatus}</span>
          </div>

          <div className="category-tabs" aria-label="Menu categories">
            {categories.map((cat) => (
              <button
                key={cat}
                className={category === cat ? "active" : ""}
                onClick={() => setCategory(cat)}
                type="button"
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="menu-grid">
            {filteredMenu.map((item) => (
              <article className="menu-card" key={item.id}>
                <div className="menu-card-body">
                  <div>
                    <span className="pill">{item.category}</span>
                    <h3>{item.name}</h3>
                    <p>{item.description}</p>
                  </div>
                  <div className="card-footer">
                    <strong>{money(item.price)}</strong>
                    <button type="button" onClick={() => addToCart(item)}>Add</button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="order" className="section order-section">
          <div className="order-panel">
            <div className="cart-panel">
              <p className="eyebrow">Your order</p>
              <h2>Cart</h2>
              {cart.length === 0 ? (
                <p className="empty">Your cart is empty. Add a dish from the menu.</p>
              ) : (
                <div className="cart-lines">
                  {cart.map((line) => (
                    <div className="cart-line" key={line.id}>
                      <div>
                        <strong>{line.name}</strong>
                        <span>{money(line.price)} each</span>
                      </div>
                      <div className="qty-control">
                        <button type="button" onClick={() => updateQuantity(line.id, -1)}>-</button>
                        <span>{line.quantity}</span>
                        <button type="button" onClick={() => updateQuantity(line.id, 1)}>+</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="totals">
                <div><span>Subtotal</span><strong>{money(subtotal)}</strong></div>
                <div><span>Estimated tax</span><strong>{money(tax)}</strong></div>
                <div className="grand"><span>Total</span><strong>{money(total)}</strong></div>
              </div>
            </div>

            <form className="checkout" onSubmit={submitOrder}>
              <p className="eyebrow">Pickup details</p>
              <h2>Place order</h2>
              <label>
                Name
                <input
                  required
                  value={form.name}
                  onChange={(event) => setForm({ ...form, name: event.target.value })}
                  placeholder="Your name"
                />
              </label>
              <label>
                Phone
                <input
                  required
                  value={form.phone}
                  onChange={(event) => setForm({ ...form, phone: event.target.value })}
                  placeholder="(555) 555-5555"
                />
              </label>
              <label>
                Pickup time
                <select
                  value={form.pickupTime}
                  onChange={(event) => setForm({ ...form, pickupTime: event.target.value })}
                >
                  <option>ASAP</option>
                  <option>12:30 PM</option>
                  <option>1:00 PM</option>
                  <option>6:30 PM</option>
                  <option>7:00 PM</option>
                </select>
              </label>
              <label>
                Notes
                <textarea
                  value={form.notes}
                  onChange={(event) => setForm({ ...form, notes: event.target.value })}
                  placeholder="Mild spice, extra chutney, etc."
                />
              </label>
              <button className="btn primary full" type="submit" disabled={cart.length === 0 || isSubmitting}>
                {isSubmitting ? "Placing order..." : "Place pickup order"}
              </button>
              {orderError && (
                <div className="error-message" role="alert">
                  {orderError}
                </div>
              )}
              {order && (
                <div className="confirmation" role="status">
                  Order #{order.id} confirmed for {order.customerName}. Pickup: {order.pickupTime}.
                  Total: {money(order.total)}.
                </div>
              )}
            </form>
          </div>
        </section>
      </main>
    </div>
  );
}
