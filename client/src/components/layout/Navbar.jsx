import { useEffect, useState, useRef } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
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

const NAV_ITEMS = [
  { label: 'Home', to: '/', end: true },
  { label: 'Explore', to: '/explore', matchPaths: ['/explore', '/marketplace'] },
  { label: 'How It Works', to: '/how-it-works' },
  { label: 'Community', to: '/community' },
  { label: 'About', to: '/about' },
];

export default function Navbar() {
  const { user, logout, wishlistIds } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const menuRef = useRef(null);
  const notifRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 14);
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

  return (
    <header className="sticky top-0 z-50 px-3 sm:px-6 pt-2.5 pb-1 pointer-events-none">
      <div
        className={`pointer-events-auto max-w-7xl mx-auto px-4 sm:px-5 h-14 sm:h-[60px] flex items-center justify-between gap-4 rounded-2xl transition-all duration-300 ${
          scrolled
            ? 'bg-white/78 backdrop-blur-xl backdrop-saturate-150 border border-white/90 shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_14px_34px_-16px_rgba(20,92,69,0.22)]'
            : 'bg-white/60 backdrop-blur-lg border border-white/70 shadow-[0_6px_22px_-12px_rgba(20,92,69,0.12)]'
        }`}
      >
        {/* Brand */}
        <Link to="/" className="shrink-0" aria-label="CampusCycle Home">
          <Logo size={30} />
        </Link>

        {/* Desktop Nav with sliding active pill */}
        <nav className="hidden lg:flex items-center gap-1 bg-[#F2F6F3]/75 p-1 rounded-full border border-[#E6ECE7]/80">
          {NAV_ITEMS.map((item) => {
            const active = item.end
              ? location.pathname === item.to
              : item.matchPaths
              ? item.matchPaths.some((p) => location.pathname.startsWith(p))
              : location.pathname.startsWith(item.to);
            return (
              <NavLink
                key={item.label}
                to={item.to}
                end={item.end}
                className={`relative px-3.5 py-1.5 rounded-full text-[13px] font-semibold transition-colors ${
                  active ? 'text-[#145C45]' : 'text-[#54635C] hover:text-[#17221D]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="cc-nav-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-white shadow-[0_2px_8px_-2px_rgba(20,92,69,0.14)] -z-0"
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="hidden md:flex items-center gap-2">
          {user ? (
            <>
              <Link to="/create-listing" className="cc-btn-primary text-[13px] px-4 py-2">
                <Plus className="w-3.5 h-3.5" />
                List Item
              </Link>

              <Link
                to="/wishlist"
                className="relative w-9 h-9 rounded-full hover:bg-white border border-transparent hover:border-[#E6ECE7] flex items-center justify-center text-[#17221D] transition-all"
                aria-label="Wishlist"
              >
                <Heart className="w-[17px] h-[17px]" />
                {wishlistIds.size > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-[#20A477] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {wishlistIds.size}
                  </span>
                )}
              </Link>

              <Link
                to="/messages"
                className="w-9 h-9 rounded-full hover:bg-white border border-transparent hover:border-[#E6ECE7] flex items-center justify-center text-[#17221D] transition-all"
                aria-label="Messages"
              >
                <MessageSquare className="w-[17px] h-[17px]" />
              </Link>

              {/* Notifications */}
              <div className="relative" ref={notifRef}>
                <button
                  onClick={() => setNotifOpen((o) => !o)}
                  className="relative w-9 h-9 rounded-full hover:bg-white border border-transparent hover:border-[#E6ECE7] flex items-center justify-center text-[#17221D] transition-all"
                  aria-label="Notifications"
                >
                  <Bell className="w-[17px] h-[17px]" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-white" />
                  )}
                </button>
                <AnimatePresence>
                  {notifOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.97 }}
                      transition={{ duration: 0.16 }}
                      className="absolute right-0 mt-3 w-80 bg-white/95 backdrop-blur-xl rounded-2xl border border-[#E6ECE7] shadow-[0_24px_56px_-16px_rgba(20,92,69,0.22)] overflow-hidden"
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
                                !n.isRead ? 'bg-[#C8EF87]/18' : ''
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
                  className="flex items-center gap-2 p-0.5 rounded-full hover:ring-2 hover:ring-[#145C45]/15 transition-all"
                  aria-label="Open account menu"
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
                      className="absolute right-0 mt-3 w-60 bg-white/95 backdrop-blur-xl rounded-2xl border border-[#E6ECE7] shadow-[0_24px_56px_-16px_rgba(20,92,69,0.22)] py-2 overflow-hidden"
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
                          className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-semibold text-[#145C45] hover:bg-[#C8EF87]/20"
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
                className="text-[13px] font-semibold text-[#17221D] hover:text-[#145C45] px-4 py-2 rounded-full hover:bg-white/80 transition-colors"
              >
                Login
              </Link>
              <Link to="/register" className="cc-btn-primary text-[13px] px-5 py-2">
                Get Started
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          onClick={() => setMobileOpen((v) => !v)}
          className="md:hidden w-9 h-9 rounded-xl bg-white/90 border border-[#E6ECE7] flex items-center justify-center text-[#17221D]"
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X className="w-4.5 h-4.5" /> : <Menu className="w-4.5 h-4.5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.18 }}
            className="pointer-events-auto md:hidden mt-2 max-w-7xl mx-auto rounded-2xl overflow-hidden bg-white/95 backdrop-blur-xl border border-[#E6ECE7] shadow-[0_20px_48px_-16px_rgba(20,92,69,0.22)]"
          >
            <div className="px-4 py-4 space-y-1">
              <Link to="/" onClick={() => setMobileOpen(false)} className="block px-3 py-2.5 rounded-xl text-sm font-medium text-[#17221D] hover:bg-[#F8FAF7]">
                Home
              </Link>
              <Link to="/explore" onClick={() => setMobileOpen(false)} className="block px-3 py-2.5 rounded-xl text-sm font-medium text-[#17221D] hover:bg-[#F8FAF7]">
                Explore
              </Link>
              <Link to="/how-it-works" onClick={() => setMobileOpen(false)} className="block px-3 py-2.5 rounded-xl text-sm font-medium text-[#17221D] hover:bg-[#F8FAF7]">
                How It Works
              </Link>
              <Link to="/community" onClick={() => setMobileOpen(false)} className="block px-3 py-2.5 rounded-xl text-sm font-medium text-[#17221D] hover:bg-[#F8FAF7]">
                Community
              </Link>
              <Link to="/about" onClick={() => setMobileOpen(false)} className="block px-3 py-2.5 rounded-xl text-sm font-medium text-[#17221D] hover:bg-[#F8FAF7]">
                About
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
                  <Link to="/login" onClick={() => setMobileOpen(false)} className="flex-1 text-center py-2.5 cc-btn-secondary text-sm">
                    Login
                  </Link>
                  <Link to="/register" onClick={() => setMobileOpen(false)} className="flex-1 text-center py-2.5 cc-btn-primary text-sm">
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
