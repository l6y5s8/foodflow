import { createContext, useContext, useState, useEffect } from 'react';
import api from '../api';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { user } = useAuth();
  const [cart, setCart] = useState([]);
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    if (user) fetchCart();
    else { setCart([]); setCartCount(0); }
  }, [user]);

  async function fetchCart() {
    try {
      const res = await api.get('/cart');
      setCart(res.data);
      setCartCount(res.data.reduce((s, i) => s + i.quantity, 0));
    } catch {}
  }

  async function addToCart(menuItemId, quantity = 1) {
    await api.post('/cart', { menu_item_id: menuItemId, quantity });
    await fetchCart();
  }

  async function updateQuantity(itemId, quantity) {
    if (quantity < 1) return removeItem(itemId);
    await api.put(`/cart/${itemId}`, { quantity });
    await fetchCart();
  }

  async function removeItem(itemId) {
    await api.delete(`/cart/${itemId}`);
    await fetchCart();
  }

  async function clearCart() {
    await api.delete('/cart');
    setCart([]);
    setCartCount(0);
  }

  return (
    <CartContext.Provider value={{ cart, cartCount, fetchCart, addToCart, updateQuantity, removeItem, clearCart }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
