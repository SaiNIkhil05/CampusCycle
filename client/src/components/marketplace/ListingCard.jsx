import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, MapPin, Package } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { CONDITION_MAP, EXCHANGE_TYPE_MAP, formatPrice, timeAgo } from '../../lib/constants';
import Avatar from '../ui/Avatar';
import VerificationBadge from '../ui/VerificationBadge';

export default function ListingCard({ listing, view = 'grid' }) {
  const { wishlistIds, toggleWishlist } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const saved = wishlistIds.has(listing._id);
  const exType = EXCHANGE_TYPE_MAP[listing.exchangeType] || EXCHANGE_TYPE_MAP.sell;

  const handleWishlist = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      const result = await toggleWishlist(listing._id);
      if (result?.requiresAuth) {
        toast.info('Sign in to save items to your wishlist.');
        navigate('/login');
        return;
      }
      toast.success(result.saved ? 'Added to wishlist' : 'Removed from wishlist');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update wishlist');
    }
  };

  const imageUrl = listing.images?.[0];

  if (view === 'list') {
    return (
      <motion.div
        whileHover={{ y: -3 }}
        whileTap={{ scale: 0.99 }}
        transition={{ type: 'spring', stiffness: 360, damping: 26 }}
      >
        <Link
          to={`/marketplace/${listing._id}`}
          className="group relative cc-card cc-card-hover flex flex-col sm:flex-row rounded-2xl overflow-hidden"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out bg-gradient-to-r from-transparent via-white/22 to-transparent skew-x-[-18deg]"
          />
        <div className="relative sm:w-56 h-44 sm:h-auto shrink-0 bg-[#EEF3EF] overflow-hidden">
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={listing.title}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-[#78847D]">
              <Package className="w-10 h-10 opacity-40" />
            </div>
          )}
          <button
            onClick={handleWishlist}
            aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'}
            className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center shadow-sm hover:scale-110 transition-transform"
          >
            <Heart className={`w-4 h-4 ${saved ? 'fill-rose-500 text-rose-500' : 'text-[#17221D]'}`} />
          </button>
        </div>

        <div className="flex-1 p-5 flex flex-col justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${exType.color}`}>
                {exType.badge}
              </span>
              <span className="text-xs font-medium text-[#78847D]">{listing.category}</span>
              <span className="text-xs text-[#78847D]">• {CONDITION_MAP[listing.condition] || listing.condition}</span>
            </div>
            <h3 className="font-display font-bold text-lg text-[#17221D] group-hover:text-[#145C45] transition-colors line-clamp-1">
              {listing.title}
            </h3>
            <p className="text-sm text-[#78847D] mt-1 line-clamp-2">{listing.description}</p>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-[#E6ECE7]">
            <div className="flex items-center gap-2">
              <Avatar user={listing.seller} size="sm" />
              <div>
                <div className="flex items-center gap-1 text-xs font-semibold text-[#17221D]">
                  {listing.seller?.fullName || 'Student'}
                  <VerificationBadge status={listing.seller?.verificationStatus} />
                </div>
                <div className="flex items-center gap-1 text-[11px] text-[#78847D]">
                  <MapPin className="w-3 h-3" />
                  {listing.pickupLocation || listing.campus}
                </div>
              </div>
            </div>
            <div className="text-right">
              <p className="font-display font-extrabold text-lg text-[#145C45] tabular-nums">{formatPrice(listing)}</p>
              <p className="text-[11px] text-[#78847D]">{timeAgo(listing.createdAt)}</p>
            </div>
          </div>
        </div>
      </Link>
      </motion.div>
    );
  }

  return (
    <motion.div
      whileHover={{ y: -5 }}
      whileTap={{ scale: 0.985 }}
      transition={{ type: 'spring', stiffness: 360, damping: 24 }}
      className="h-full"
    >
      <Link
        to={`/marketplace/${listing._id}`}
        className="group relative cc-card cc-card-hover flex flex-col rounded-2xl overflow-hidden h-full"
      >
        {/* Subtle glossy sheen sweep on hover */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out bg-gradient-to-r from-transparent via-white/25 to-transparent skew-x-[-18deg]"
        />
      {/* Image */}
      <div className="relative aspect-[4/3] bg-[#EEF3EF] overflow-hidden">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={listing.title}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-[#78847D]">
            <Package className="w-10 h-10 opacity-40" />
          </div>
        )}

        {/* Top badges */}
        <div className="absolute top-3 left-3 flex items-center gap-1.5">
          <span
            className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold border backdrop-blur-sm shadow-sm ${
              listing.exchangeType === 'donate'
                ? 'bg-[#C8EF87]/95 text-[#145C45] border-[#A7D95C]'
                : 'bg-white/92 text-[#17221D] border-white/60'
            }`}
          >
            {exType.badge}
          </span>
          {listing.status !== 'available' && (
            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#17221D]/80 text-white backdrop-blur-sm capitalize">
              {listing.status}
            </span>
          )}
        </div>

        {/* Wishlist button */}
        <motion.button
          whileTap={{ scale: 0.8 }}
          onClick={handleWishlist}
          aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'}
          className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/90 hover:bg-white backdrop-blur-sm flex items-center justify-center shadow-sm transition-colors"
        >
          <Heart
            className={`w-4 h-4 transition-colors ${
              saved ? 'fill-rose-500 text-rose-500' : 'text-[#17221D]'
            }`}
          />
        </motion.button>
      </div>

      {/* Body */}
      <div className="p-4 flex flex-col flex-1 gap-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#20A477] truncate">
            {listing.category}
          </span>
          <span className="text-[11px] font-medium text-[#78847D] bg-[#F3F6F3] px-2 py-0.5 rounded-full shrink-0">
            {CONDITION_MAP[listing.condition] || listing.condition}
          </span>
        </div>

        <h3 className="font-display font-bold text-[15px] leading-snug text-[#17221D] group-hover:text-[#145C45] transition-colors line-clamp-2 min-h-[2.6em]">
          {listing.title}
        </h3>

        <div className="flex items-center justify-between mt-auto pt-1">
          <p className="font-display font-extrabold text-lg text-[#145C45] tabular-nums">
            {formatPrice(listing)}
          </p>
          <span className="text-[11px] text-[#78847D]">{timeAgo(listing.createdAt)}</span>
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-[#E6ECE7]">
          <div className="flex items-center gap-2 min-w-0">
            <Avatar user={listing.seller} size="xs" />
            <span className="text-xs font-medium text-[#17221D] truncate">
              {listing.seller?.fullName?.split(' ')[0] || 'Student'}
            </span>
            <VerificationBadge status={listing.seller?.verificationStatus} />
          </div>
          <div className="flex items-center gap-1 text-[11px] text-[#78847D] shrink-0 max-w-[48%]">
            <MapPin className="w-3 h-3 shrink-0" />
            <span className="truncate">{listing.pickupLocation || listing.campus}</span>
          </div>
        </div>
      </div>
      </Link>
    </motion.div>
  );
}
