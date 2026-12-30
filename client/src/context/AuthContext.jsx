import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [wishlistIds, setWishlistIds] = useState(new Set());

  const fetchWishlistIds = useCallback(async () => {
    try {
      const { data } = await api.get('/wishlist/ids');
      setWishlistIds(new Set(data.ids));
    } catch {
      setWishlistIds(new Set());
    }
  }, []);

  const refreshUser = useCallback(async () => {
    const token = localStorage.getItem('cc_token');
    if (!token) {
      setUser(null);
      setWishlistIds(new Set());
      setLoading(false);
      return;
    }
    try {
      const { data } = await api.get('/auth/me');
      setUser(data.user);
      await fetchWishlistIds();
    } catch {
      localStorage.removeItem('cc_token');
      setUser(null);
      setWishlistIds(new Set());
    } finally {
      setLoading(false);
    }
  }, [fetchWishlistIds]);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('cc_token', data.token);
    setUser(data.user);
    await fetchWishlistIds();
    return data.user;
  };

  const register = async (payload) => {
    const { data } = await api.post('/auth/register', payload);
    localStorage.setItem('cc_token', data.token);
    setUser(data.user);
    setWishlistIds(new Set());
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem('cc_token');
    setUser(null);
    setWishlistIds(new Set());
  };

  const toggleWishlist = async (listingId) => {
    if (!user) return { requiresAuth: true };
    const { data } = await api.post(`/wishlist/toggle/${listingId}`);
    setWishlistIds((prev) => {
      const next = new Set(prev);
      if (data.saved) next.add(listingId);
      else next.delete(listingId);
      return next;
    });
    return data;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        loading,
        login,
        register,
        logout,
        refreshUser,
        wishlistIds,
        toggleWishlist,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
