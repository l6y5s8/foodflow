import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api';
import RestaurantCard from '../components/RestaurantCard';
import MenuItemCard from '../components/MenuItemCard';
import './Home.css';

const CATEGORIES = ['Pizza', 'Burgers', 'Sushi', 'Indian', 'Mexican', 'Chinese', 'Desserts'];
const CATEGORY_ICONS = { Pizza: '🍕', Burgers: '🍔', Sushi: '🍣', Indian: '🍛', Mexican: '🌮', Chinese: '🥡', Desserts: '🍰' };

export default function Home() {
  const [restaurants, setRestaurants] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/restaurants?page=1').then(r => setRestaurants(r.data.restaurants.slice(0, 4)));
    api.get('/menu?page=1').then(r => setFeatured(r.data.items.slice(0, 4)));
  }, []);

  function handleSearch(e) {
    e.preventDefault();
    if (search.trim()) navigate(`/menu?search=${encodeURIComponent(search)}`);
  }

  return (
    <div className="home">
      {/* Hero */}
      <section className="hero">
        <div className="hero-overlay" />
        <div className="hero-content container">
          <div className="hero-text">
            <h1>Great food,<br /><span>delivered fast</span></h1>
            <p>Order from the best local restaurants and get it delivered to your door in minutes.</p>
          </div>
          <form className="hero-search" onSubmit={handleSearch}>
            <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.35-4.35M17 11A6 6 0 115 11a6 6 0 0112 0z" />
            </svg>
            <input
              type="text"
              placeholder="Search for dishes, cuisines..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            <button type="submit" className="btn btn-primary">Search</button>
          </form>
        </div>
      </section>

      {/* Category chips */}
      <section className="categories-section">
        <div className="container">
          <div className="categories-grid">
            {CATEGORIES.map(cat => (
              <Link key={cat} to={`/menu?category=${cat}`} className="category-chip">
                <span className="cat-icon">{CATEGORY_ICONS[cat]}</span>
                <span>{cat}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Restaurants */}
      <section className="home-section">
        <div className="container">
          <div className="section-header">
            <h2>Popular Restaurants</h2>
            <Link to="/restaurants" className="see-all">See all →</Link>
          </div>
          <div className="grid-3">
            {restaurants.map(r => <RestaurantCard key={r.id} restaurant={r} />)}
          </div>
        </div>
      </section>

      {/* Featured items */}
      <section className="home-section home-section-alt">
        <div className="container">
          <div className="section-header">
            <h2>Featured Dishes</h2>
            <Link to="/menu" className="see-all">Browse menu →</Link>
          </div>
          <div className="grid-3">
            {featured.map(item => <MenuItemCard key={item.id} item={item} />)}
          </div>
        </div>
      </section>
    </div>
  );
}
