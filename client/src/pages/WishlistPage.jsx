import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import api from '../lib/api';
import ListingCard from '../components/marketplace/ListingCard';
import ListingSkeleton from '../components/marketplace/ListingSkeleton';

export default function WishlistPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/wishlist')
      .then(({ data }) => setItems(data.items || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#20A477] mb-1.5">Saved Items</p>
        <h1 className="font-display font-extrabold text-3xl text-[#17221D]">Your Wishlist</h1>
      </div>

      {loading ? (
        <ListingSkeleton count={3} />
      ) : items.length === 0 ? (
        <div className="cc-card rounded-3xl p-14 text-center">
          <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-500 flex items-center justify-center mx-auto mb-4">
            <Heart className="w-6 h-6" />
          </div>
          <h2 className="font-display font-bold text-xl text-[#17221D]">Nothing saved yet</h2>
          <p className="text-sm text-[#78847D] mt-1">Tap the heart icon on any listing to keep track of it here.</p>
          <Link to="/marketplace" className="mt-6 inline-flex rounded-full bg-[#145C45] text-white text-sm font-semibold px-6 py-2.5">
            Explore Marketplace
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((entry) => (
            <ListingCard key={entry._id} listing={entry.listing} />
          ))}
        </div>
      )}
    </div>
  );
}
