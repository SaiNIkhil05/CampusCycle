import { Link } from 'react-router-dom';
import { Github, Instagram, Linkedin, Twitter } from 'lucide-react';
import Logo from '../ui/Logo';

export default function Footer() {
  return (
    <footer id="footer" className="bg-gradient-to-b from-[#123328] to-[#0B231B] text-white/80 mt-20 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-white/10">
          <div className="lg:col-span-2 space-y-4">
            <Logo size={34} dark />
            <p className="text-sm text-white/65 max-w-sm leading-relaxed">
              Your Campus. Your Community. Your Cycle. The trusted student-only ecosystem to buy,
              sell, rent, borrow, lend, and donate college essentials sustainably.
            </p>
            <div className="flex items-center gap-3 pt-2">
              {[Twitter, Instagram, Linkedin, Github].map((Icon, i) => (
                <a
                  key={i}
                  href="#footer"
                  aria-label="CampusCycle social"
                  className="w-9 h-9 rounded-full bg-white/8 hover:bg-[#C8EF87] hover:text-[#145C45] flex items-center justify-center transition-colors"
                >
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h4 className="font-display font-bold text-sm text-white mb-4">Explore</h4>
            <ul className="space-y-2.5 text-sm text-white/65">
              <li><Link to="/explore" className="hover:text-[#C8EF87] transition-colors">Explore Marketplace</Link></li>
              <li><Link to="/explore?exchangeType=rent" className="hover:text-[#C8EF87] transition-colors">Rentals</Link></li>
              <li><Link to="/explore?exchangeType=donate" className="hover:text-[#C8EF87] transition-colors">Free Donations</Link></li>
              <li><Link to="/create-listing" className="hover:text-[#C8EF87] transition-colors">List an Item</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-display font-bold text-sm text-white mb-4">Community</h4>
            <ul className="space-y-2.5 text-sm text-white/65">
              <li><Link to="/how-it-works" className="hover:text-[#C8EF87] transition-colors">How It Works</Link></li>
              <li><Link to="/community" className="hover:text-[#C8EF87] transition-colors">Community Hub</Link></li>
              <li><Link to="/about" className="hover:text-[#C8EF87] transition-colors">About CampusCycle</Link></li>
              <li><Link to="/dashboard" className="hover:text-[#C8EF87] transition-colors">Student Dashboard</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-display font-bold text-sm text-white mb-4">Trust & Legal</h4>
            <ul className="space-y-2.5 text-sm text-white/65">
              <li><Link to="/community-guidelines" className="hover:text-[#C8EF87] transition-colors">Safety & Support</Link></li>
              <li><Link to="/privacy" className="hover:text-[#C8EF87] transition-colors">Privacy Policy</Link></li>
              <li><Link to="/terms" className="hover:text-[#C8EF87] transition-colors">Terms & Conditions</Link></li>
              <li><Link to="/login" className="hover:text-[#C8EF87] transition-colors">Campus Login</Link></li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/50">
          <p>© {new Date().getFullYear()} CampusCycle. Built for sustainable campus living.</p>
          <p>Demo platform seeded with sample student listings for evaluation.</p>
        </div>
      </div>
    </footer>
  );
}
