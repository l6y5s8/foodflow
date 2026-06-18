import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../api';
import MenuItemCard from '../components/MenuItemCard';

const CATEGORIES = ['', 'Starters', 'Main Course', 'Desserts', 'Drinks'];

export default function Menu() {
  const [sp, setSp] = useSearchParams();
  const [data, setData] = useState({ items: [], total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const search = sp.get('search') || '';
  const category = sp.get('category') || '';
  const page = parseInt(sp.get('page') || '1');

  useEffect(() => {
    setLoading(true);
    api.get(`/menu?search=${search}&category=${category}&page=${page}`)
      .then(r => setData(r.data))
      .finally(() => setLoading(false));
  }, [search, category, page]);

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
          <h1>Full Menu</h1>
          <p style={{ color: 'var(--text-muted)' }}>{data.total} items available</p>
        </div>

        <div className="filter-row">
          <div className="search-bar">
            <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.35-4.35M17 11A6 6 0 115 11a6 6 0 0112 0z" />
            </svg>
            <input
              placeholder="Search dishes..."
              value={search}
              onChange={e => setParam('search', e.target.value)}
            />
          </div>
          <select className="filter-select" value={category} onChange={e => setParam('category', e.target.value)}>
            <option value="">All categories</option>
            {CATEGORIES.filter(Boolean).map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        {loading ? (
          <div className="empty-state"><p>Loading...</p></div>
        ) : data.items.length === 0 ? (
          <div className="empty-state">
            <h3>No items found</h3>
            <p>Try a different search or category</p>
          </div>
        ) : (
          <>
            <div className="grid-3">
              {data.items.map(item => <MenuItemCard key={item.id} item={item} />)}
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
