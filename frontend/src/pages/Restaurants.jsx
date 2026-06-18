import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../api';
import RestaurantCard from '../components/RestaurantCard';

const CUISINES = ['', 'Italian', 'Indian', 'Chinese', 'Mexican', 'American'];

export default function Restaurants() {
  const [sp, setSp] = useSearchParams();
  const [data, setData] = useState({ restaurants: [], total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const search = sp.get('search') || '';
  const cuisine = sp.get('cuisine') || '';
  const page = parseInt(sp.get('page') || '1');

  useEffect(() => {
    setLoading(true);
    api.get(`/restaurants?search=${search}&cuisine=${cuisine}&page=${page}`)
      .then(r => setData(r.data))
      .finally(() => setLoading(false));
  }, [search, cuisine, page]);

  function setParam(key, val) {
    const next = new URLSearchParams(sp);
    if (val) next.set(key, val); else next.delete(key);
    if (key !== 'page') next.delete('page');
    setSp(next);
  }

  return (
    <div className="page">
      <div className="container">
        <div className="page-header">
          <h1>Restaurants</h1>
          <p style={{ color: 'var(--text-muted)' }}>{data.total} restaurants available</p>
        </div>

        <div className="filter-row">
          <div className="search-bar">
            <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.35-4.35M17 11A6 6 0 115 11a6 6 0 0112 0z" />
            </svg>
            <input
              placeholder="Search restaurants..."
              value={search}
              onChange={e => setParam('search', e.target.value)}
            />
          </div>
          <select className="filter-select" value={cuisine} onChange={e => setParam('cuisine', e.target.value)}>
            <option value="">All cuisines</option>
            {CUISINES.filter(Boolean).map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        {loading ? (
          <div className="empty-state"><p>Loading...</p></div>
        ) : data.restaurants.length === 0 ? (
          <div className="empty-state">
            <h3>No restaurants found</h3>
            <p>Try adjusting your search or filters</p>
          </div>
        ) : (
          <>
            <div className="grid-3">
              {data.restaurants.map(r => <RestaurantCard key={r.id} restaurant={r} />)}
            </div>
            {data.totalPages > 1 && (
              <div className="pagination">
                <button disabled={page <= 1} onClick={() => setParam('page', page - 1)}>‹ Prev</button>
                {Array.from({ length: data.totalPages }, (_, i) => i + 1).map(p => (
                  <button key={p} className={p === page ? 'active' : ''} onClick={() => setParam('page', p)}>{p}</button>
                ))}
                <button disabled={page >= data.totalPages} onClick={() => setParam('page', page + 1)}>Next ›</button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
