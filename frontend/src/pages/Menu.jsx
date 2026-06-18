import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getMenuItems } from "../api/client.js";
import MenuItemCard from "../components/MenuItemCard.jsx";

const CATEGORIES = [
  { key: "all", label: "All" },
  { key: "bread", label: "Breads" },
  { key: "pastry", label: "Pastries" },
];

export default function Menu() {
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState("loading"); // loading | success | error
  const [activeCategory, setActiveCategory] = useState("all");

  useEffect(() => {
    let isMounted = true;
    setStatus("loading");

    getMenuItems(activeCategory === "all" ? undefined : activeCategory)
      .then((data) => {
        if (isMounted) {
          setItems(data);
          setStatus("success");
        }
      })
      .catch(() => {
        if (isMounted) setStatus("error");
      });

    return () => {
      isMounted = false;
    };
  }, [activeCategory]);

  return (
    <>
      <div className="page-banner">
        <div className="wrap">
          <h1>Our Menu</h1>
          <div className="crumb"><Link to="/">Home</Link> / Menu</div>
        </div>
      </div>

      <section>
        <div className="wrap">
          <div className="section-head">
            <span className="section-eyebrow">Fresh daily</span>
            <h2>What's in the case</h2>
            <p>Pulled live from the kitchen's menu list — give it a moment to load.</p>
          </div>

          <div className="category-filter">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.key}
                className={activeCategory === cat.key ? "active" : undefined}
                onClick={() => setActiveCategory(cat.key)}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {status === "loading" && <p className="state-message">Loading menu&hellip;</p>}

          {status === "error" && (
            <p className="state-message error">
              Couldn't load the menu right now. Please try again shortly.
            </p>
          )}

          {status === "success" && items.length === 0 && (
            <p className="state-message">Nothing in this category yet — check back soon.</p>
          )}

          {status === "success" && items.length > 0 && (
            <div className="grid-3">
              {items.map((item) => (
                <MenuItemCard key={item.Id} item={{
                  name: item.Name,
                  description: item.Description,
                  price: item.Price,
                  imageUrl: item.ImageUrl,
                }} />
              ))}
            </div>
          )}
        </div>
      </section>

      <section style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="section-head">
            <span className="section-eyebrow">Custom orders</span>
            <h2>Baking for an event?</h2>
            <p>
              We take custom orders for bread baskets, cakes, and pastry boxes with a few days'
              notice. Reach out and tell us what you're celebrating.
            </p>
          </div>
          <div style={{ textAlign: "center" }}>
            <Link to="/contact" className="btn btn-primary">Request a custom order</Link>
          </div>
        </div>
      </section>
    </>
  );
}
