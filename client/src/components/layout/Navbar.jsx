import { useEffect, useState, useRef } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bell,
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Plus,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import api from '../../lib/api';
import { timeAgo } from '../../lib/constants';
import Logo from '../ui/Logo';
import Avatar from '../ui/Avatar';

export default function Navbar() {
  const { user, logout, wishlistIds } = useAuth();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const menuRef = useRef(null);
  const notifRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  useEffect(() => {
    if (!user) return;
    api
      .get('/notifications')
      .then(({ data }) => {
        setNotifications(data.notifications || []);
        setUnreadCount(data.unreadCount || 0);
      })
      .catch(() => {});
  }, [user?._id]);

  const handleMarkAllRead = async () => {
    try {
      await api.patch('/notifications/read-all');
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch {
      // ignore
    }
  };

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium transition-colors px-1 py-1 ${
      isActive ? 'text-[#145C45] font-semibold' : 'text-[#5A6760] hover:text-[#17221D]'
    }`;

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-[#F8FAF7]/88 backdrop-blur-md border-b border-[#E6ECE7] shadow-[0_4px_20px_-10px_rgba(20,92,69,0.08)]'
          : 'bg-[#F8FAF7]/70 backdrop-blur-sm border-b border-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand */}
        <Link to="/" className="shrink-0" aria-label="CampusCycle Home">
          <Logo size={32} />
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-7">
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>
          <NavLink to="/marketplace" className={navLinkClass}>
            Explore
          </NavLink>
          <a href="/#how-it-works" className="text-sm font-medium text-[#5A6760] hover:text-[#17221D] transition-colors">
            How It Works
          </a>
          <a href="/#community" className="text-sm font-medium text-[#5A6760] hover:text-[#17221D] transition-colors">
            Community
          </a>
          <a href="/#about" className="text-sm font-medium text-[#5A6760] hover:text-[#17221D] transition-colors">
            About
          </a>
        </nav>

        {/* Right Actions */}
        <div className="hidden md:flex items-center gap-2.5">
          {user ? (
            <>
              <Link
                to="/create-listing"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#145C45] hover:bg-[#0F4735] text-white text-sm font-semibold px-4 py-2 transition-all shadow-[0_6px_16px_-6px_rgba(20,92,69,0.5)] hover:shadow-[0_10px_22px_-6px_rgba(20,92,69,0.55)]"
              >
                <Plus className="w-4 h-4" />
                List Item
              </Link>

              <Link
                to="/wishlist"
                className="relative w-9 h-9 rounded-full hover:bg-white border border-transparent hover:border-[#E6ECE7] flex items-center justify-center text-[#17221D] transition-all"
                aria-label="Wishlist"
              >
                <Heart className="w-[18px] h-[18px]" />
                {wishlistIds.size > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-[#20A477] text-white text-[10px] font-bold flex items-center justify-center">
                    {wishlistIds.size}
                  </span>
                )}
              </Link>

              <Link
                to="/messages"
                className="w-9 h-9 rounded-full hover:bg-white border border-transparent hover:border-[#E6ECE7] flex items-center justify-center text-[#17221D] transition-all"
                aria-label="Messages"
              >
                <MessageSquare className="w-[18px] h-[18px]" />
              </Link>

              {/* Notifications */}
              <div className="relative" ref={notifRef}>
                <button
                  onClick={() => setNotifOpen((o) => !o)}
                  className="relative w-9 h-9 rounded-full hover:bg-white border border-transparent hover:border-[#E6ECE7] flex items-center justify-center text-[#17221D] transition-all"
                  aria-label="Notifications"
                >
                  <Bell className="w-[18px] h-[18px]" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-[#F8FAF7]" />
                  )}
                </button>
                <AnimatePresence>
                  {notifOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.97 }}
                      transition={{ duration: 0.16 }}
                      className="absolute right-0 mt-2 w-80 bg-white rounded-2xl border border-[#E6ECE7] shadow-[0_20px_50px_-15px_rgba(20,92,69,0.2)] overflow-hidden"
                    >
                      <div className="flex items-center justify-between px-4 py-3 border-b border-[#E6ECE7]">
                        <span className="font-display font-bold text-sm text-[#17221D]">Notifications</span>
                        {unreadCount > 0 && (
                          <button
                            onClick={handleMarkAllRead}
                            className="text-xs font-semibold text-[#145C45] hover:underline"
                          >
                            Mark all read
                          </button>
                        )}
                      </div>
                      <div className="max-h-72 overflow-y-auto divide-y divide-[#F1F5F2]">
                        {notifications.length === 0 ? (
                          <p className="text-sm text-[#78847D] text-center py-8">You're all caught up!</p>
                        ) : (
                          notifications.slice(0, 8).map((n) => (
                            <button
                              key={n._id}
                              onClick={() => {
                                setNotifOpen(false);
                                if (n.link) navigate(n.link);
                              }}
                              className={`w-full text-left px-4 py-3 hover:bg-[#F8FAF7] transition-colors ${
                                !n.isRead ? 'bg-[#C8EF87]/15' : ''
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <p className="text-xs font-semibold text-[#17221D] truncate">{n.title}</p>
                                <span className="text-[10px] text-[#78847D] shrink-0">{timeAgo(n.createdAt)}</span>
                              </div>
                              <p className="text-xs text-[#78847D] mt-0.5 line-clamp-2">{n.message}</p>
                            </button>
                          ))
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* User Menu */}
              <div className="relative" ref={menuRef}>
                <button
                  onClick={() => setMenuOpen((o) => !o)}
                  className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-full hover:bg-white border border-transparent hover:border-[#E6ECE7] transition-all"
                >
                  <Avatar user={user} size="sm" />
                </button>
                <AnimatePresence>
                  {menuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.97 }}
                      transition={{ duration: 0.16 }}
                      className="absolute right-0 mt-2 w-60 bg-white rounded-2xl border border-[#E6ECE7] shadow-[0_20px_50px_-15px_rgba(20,92,69,0.2)] py-2 overflow-hidden"
                    >
                      <div className="px-4 py-2.5 border-b border-[#E6ECE7]">
                        <p className="font-semibold text-sm text-[#17221D] truncate">{user.fullName}</p>
                        <p className="text-xs text-[#78847D] truncate">{user.email}</p>
                      </div>
                      <Link
                        to="/dashboard"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-[#17221D] hover:bg-[#F8FAF7]"
                      >
                        <LayoutDashboard className="w-4 h-4 text-[#78847D]" />
                        Dashboard
                      </Link>
                      <Link
                        to="/dashboard/settings"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-[#17221D] hover:bg-[#F8FAF7]"
                      >
                        <User className="w-4 h-4 text-[#78847D]" />
                        Profile & Verification
                      </Link>
                      {user.role === 'admin' && (
                        <Link
                          to="/admin"
                          onClick={() => setMenuOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-[#145C45] hover:bg-[#C8EF87]/20"
                        >
                          <ShieldCheck className="w-4 h-4" />
                          Admin Console
                        </Link>
                      )}
                      <div className="my-1 border-t border-[#E6ECE7]" />
                      <button
                        onClick={() => {
                          setMenuOpen(false);
                          logout();
                          navigate('/');
                        }}
                        className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-rose-600 hover:bg-rose-50"
                      >
                        <LogOut className="w-4 h-4" />
                        Sign Out
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="text-sm font-semibold text-[#17221D] hover:text-[#145C45] px-4 py-2 rounded-full transition-colors"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center justify-center rounded-full bg-[#145C45] hover:bg-[#0F4735] text-white text-sm font-semibold px-5 py-2.5 transition-all shadow-[0_8px_20px_-8px_rgba(20,92,69,0.55)]"
              >
                Get Started
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          onClick={() => setMobileOpen((v) => !v)}
          className="md:hidden w-10 h-10 rounded-xl bg-white border border-[#E6ECE7] flex items-center justify-center text-[#17221D]"
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden overflow-hidden bg-white border-b border-[#E6ECE7]"
          >
            <div className="px-4 py-4 space-y-1">
              <Link to="/" onClick={() => setMobileOpen(false)} className="block px-3 py-2.5 rounded-xl text-sm font-medium text-[#17221D] hover:bg-[#F8FAF7]">
                Home
              </Link>
              <Link to="/marketplace" onClick={() => setMobileOpen(false)} className="block px-3 py-2.5 rounded-xl text-sm font-medium text-[#17221D] hover:bg-[#F8FAF7]">
                Explore Marketplace
              </Link>
              <Link to="/wishlist" onClick={() => setMobileOpen(false)} className="block px-3 py-2.5 rounded-xl text-sm font-medium text-[#17221D] hover:bg-[#F8FAF7]">
                Wishlist
              </Link>
              {user ? (
                <>
                  <Link to="/create-listing" onClick={() => setMobileOpen(false)} className="block px-3 py-2.5 rounded-xl text-sm font-semibold text-[#145C45] bg-[#C8EF87]/35">
                    + Create Listing
                  </Link>
                  <Link to="/dashboard" onClick={() => setMobileOpen(false)} className="block px-3 py-2.5 rounded-xl text-sm font-medium text-[#17221D] hover:bg-[#F8FAF7]">
                    Dashboard
                  </Link>
                  <Link to="/messages" onClick={() => setMobileOpen(false)} className="block px-3 py-2.5 rounded-xl text-sm font-medium text-[#17221D] hover:bg-[#F8FAF7]">
                    Messages
                  </Link>
                  {user.role === 'admin' && (
                    <Link to="/admin" onClick={() => setMobileOpen(false)} className="block px-3 py-2.5 rounded-xl text-sm font-medium text-[#145C45] hover:bg-[#F8FAF7]">
                      Admin Console
                    </Link>
                  )}
                  <button
                    onClick={() => {
                      setMobileOpen(false);
                      logout();
                      navigate('/');
                    }}
                    className="w-full text-left px-3 py-2.5 rounded-xl text-sm font-medium text-rose-600 hover:bg-rose-50"
                  >
                    Sign Out
                  </button>
                </>
              ) : (
                <div className="pt-3 flex gap-2">
                  <Link to="/login" onClick={() => setMobileOpen(false)} className="flex-1 text-center py-2.5 rounded-full border border-[#E6ECE7] text-sm font-semibold text-[#17221D]">
                    Login
                  </Link>
                  <Link to="/register" onClick={() => setMobileOpen(false)} className="flex-1 text-center py-2.5 rounded-full bg-[#145C45] text-sm font-semibold text-white">
                    Get Started
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
