import { NavLink, useLocation } from 'react-router-dom';
import { Compass, Heart, LayoutDashboard, MessageSquare, Plus } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function MobileBottomNav() {
  const { user, wishlistIds } = useAuth();
  const location = useLocation();

  // Hide on active chat screen so input bar sits cleanly at bottom
  if (location.pathname.startsWith('/messages') || location.pathname === '/login' || location.pathname === '/register') {
    return null;
  }

  const itemClass = ({ isActive }) =>
    `flex flex-col items-center justify-center gap-0.5 flex-1 py-2 text-[10px] font-semibold transition-colors ${
      isActive ? 'text-[#145C45]' : 'text-[#78847D]'
    }`;

  return (
    <nav
      aria-label="Mobile navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/75 backdrop-blur-xl backdrop-saturate-150 border-t border-white/80 px-2 pb-[env(safe-area-inset-bottom)] shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_-8px_28px_-12px_rgba(20,92,69,0.16)]"
    >
      <div className="flex items-center justify-around h-16">
        <NavLink to="/explore" className={itemClass}>
          <Compass className="w-5 h-5" />
          <span>Explore</span>
        </NavLink>

        <NavLink to={user ? '/wishlist' : '/login'} className={itemClass}>
          <div className="relative">
            <Heart className="w-5 h-5" />
            {user && wishlistIds.size > 0 && (
              <span className="absolute -top-1 -right-2 min-w-[14px] h-3.5 px-1 rounded-full bg-[#20A477] text-white text-[9px] font-bold flex items-center justify-center">
                {wishlistIds.size}
              </span>
            )}
          </div>
          <span>Saved</span>
        </NavLink>

        <NavLink
          to={user ? '/create-listing' : '/login'}
          className="flex items-center justify-center -mt-5 w-12 h-12 rounded-full bg-[#145C45] text-[#C8EF87] shadow-[0_10px_22px_-6px_rgba(20,92,69,0.6)] ring-4 ring-[#F8FAF7]"
          aria-label="List an item"
        >
          <Plus className="w-6 h-6" />
        </NavLink>

        <NavLink to={user ? '/messages' : '/login'} className={itemClass}>
          <MessageSquare className="w-5 h-5" />
          <span>Chat</span>
        </NavLink>

        <NavLink to={user ? '/dashboard' : '/login'} className={itemClass}>
          <LayoutDashboard className="w-5 h-5" />
          <span>{user ? 'Hub' : 'Login'}</span>
        </NavLink>
      </div>
    </nav>
  );
}
