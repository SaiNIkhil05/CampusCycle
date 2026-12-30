import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Flag,
  Heart,
  MapPin,
  MessageSquare,
  Package,
  Star,
  X,
} from 'lucide-react';
import api from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { CONDITION_MAP, EXCHANGE_TYPE_MAP, formatPrice, timeAgo } from '../lib/constants';
import Avatar from '../components/ui/Avatar';
import VerificationBadge from '../components/ui/VerificationBadge';
import ListingCard from '../components/marketplace/ListingCard';

export default function ListingDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, wishlistIds, toggleWishlist } = useAuth();
  const toast = useToast();

  const [listing, setListing] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);

  const [requestOpen, setRequestOpen] = useState(false);
  const [offerPrice, setOfferPrice] = useState('');
  const [duration, setDuration] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);

  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('Inaccurate description');
  const [reportDetails, setReportDetails] = useState('');

  useEffect(() => {
    setLoading(true);
    setActiveImage(0);
    api
      .get(`/listings/${id}`)
      .then(({ data }) => {
        setListing(data.listing);
        setRelated(data.related || []);
        setOfferPrice(data.listing.price ? String(data.listing.price) : '');
      })
      .catch(() => setListing(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 animate-pulse">
        <div className="h-6 w-32 bg-[#E6ECE7] rounded-full mb-8" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7 aspect-[4/3] bg-[#E6ECE7] rounded-3xl" />
          <div className="lg:col-span-5 space-y-4">
            <div className="h-8 w-3/4 bg-[#E6ECE7] rounded-xl" />
            <div className="h-10 w-1/3 bg-[#E6ECE7] rounded-xl" />
            <div className="h-28 w-full bg-[#E6ECE7] rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="max-w-xl mx-auto px-4 py-24 text-center">
        <h1 className="font-display font-bold text-2xl text-[#17221D]">Listing not found</h1>
        <p className="text-sm text-[#78847D] mt-2">It may have been removed or marked unavailable.</p>
        <Link to="/marketplace" className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#145C45] text-white text-sm font-semibold px-6 py-3">
          Back to Marketplace
        </Link>
      </div>
    );
  }

  const saved = wishlistIds.has(listing._id);
  const exType = EXCHANGE_TYPE_MAP[listing.exchangeType] || EXCHANGE_TYPE_MAP.sell;
  const isOwner = user?._id === listing.seller?._id;

  const ctaLabel =
    listing.exchangeType === 'rent'
      ? 'Request to Rent'
      : listing.exchangeType === 'borrow'
      ? 'Offer to Lend'
      : listing.exchangeType === 'lend'
      ? 'Request to Borrow'
      : listing.exchangeType === 'donate'
      ? 'Request Free Item'
      : listing.exchangeType === 'buy'
      ? 'Offer Your Item'
      : 'Make an Offer';

  const handleChat = async () => {
    if (!user) {
      toast.info('Please sign in to message the seller.');
      return navigate('/login');
    }
    try {
      const { data } = await api.post('/messages/conversations', {
        recipientId: listing.seller._id,
        listingId: listing._id,
      });
      navigate(`/messages?conversation=${data.conversation._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not start conversation.');
    }
  };

  const handleWishlist = async () => {
    try {
      const res = await toggleWishlist(listing._id);
      if (res?.requiresAuth) return navigate('/login');
      toast.success(res.saved ? 'Saved to wishlist' : 'Removed from wishlist');
    } catch {
      toast.error('Could not update wishlist');
    }
  };

  const submitRequest = async (e) => {
    e.preventDefault();
    if (!user) return navigate('/login');
    setSending(true);
    try {
      await api.post('/requests', {
        listingId: listing._id,
        offerPrice: Number(offerPrice) || 0,
        duration,
        message,
      });
      toast.success('Request sent! Track its status in your Dashboard.');
      setRequestOpen(false);
      setMessage('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not submit request.');
    } finally {
      setSending(false);
    }
  };

  const submitReport = async (e) => {
    e.preventDefault();
    if (!user) return navigate('/login');
    try {
      const { data } = await api.post('/reports', {
        targetType: 'listing',
        targetId: listing._id,
        reason: reportReason,
        details: reportDetails,
      });
      toast.success(data.message);
      setReportOpen(false);
      setReportDetails('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit report.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <Link
        to="/marketplace"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#5A6760] hover:text-[#145C45] mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Marketplace
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
        {/* Gallery */}
        <div className="lg:col-span-7 space-y-3">
          <div className="relative aspect-[4/3] rounded-3xl overflow-hidden bg-[#EEF3EF] border border-[#E6ECE7]">
            {listing.images?.length > 0 ? (
              <img
                src={listing.images[activeImage]}
                alt={listing.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-[#78847D]">
                <Package className="w-16 h-16 opacity-35" />
              </div>
            )}
            <span className={`absolute top-4 left-4 inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border bg-white/95 backdrop-blur-sm ${exType.color}`}>
              {exType.badge}
            </span>
          </div>

          {listing.images?.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-1">
              {listing.images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImage(i)}
                  className={`w-20 h-16 rounded-xl overflow-hidden border-2 shrink-0 transition-all ${
                    activeImage === i ? 'border-[#145C45]' : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt={`Preview ${i + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details & Actions */}
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-24 space-y-5 cc-card rounded-3xl p-6 sm:p-7">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-[#20A477]">{listing.category}</span>
              <span className="text-[#DCE5DE]">•</span>
              <span className="text-xs font-semibold text-[#5A6760] bg-[#F3F6F3] px-2.5 py-0.5 rounded-full">
                {CONDITION_MAP[listing.condition] || listing.condition}
              </span>
              <span className="text-xs font-semibold text-[#145C45] bg-[#C8EF87]/40 px-2.5 py-0.5 rounded-full capitalize">
                {listing.status}
              </span>
            </div>

            <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[#17221D] leading-tight">
              {listing.title}
            </h1>

            <div className="flex items-baseline gap-3 mt-4">
              <p className="font-display font-extrabold text-4xl text-[#145C45]">{formatPrice(listing)}</p>
              {listing.deposit > 0 && (
                <span className="text-xs font-medium text-[#78847D]">
                  + ${listing.deposit} refundable deposit
                </span>
              )}
            </div>
          </div>

          <p className="text-sm text-[#4B5851] leading-relaxed whitespace-pre-line">
            {listing.description}
          </p>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="rounded-2xl bg-white border border-[#E6ECE7] p-3.5">
              <div className="flex items-center gap-1.5 text-[#78847D] mb-1">
                <MapPin className="w-3.5 h-3.5" /> Pickup Location
              </div>
              <p className="font-semibold text-[#17221D]">{listing.pickupLocation}</p>
              <p className="text-[#78847D] mt-0.5">{listing.campus}</p>
            </div>
            <div className="rounded-2xl bg-white border border-[#E6ECE7] p-3.5">
              <div className="flex items-center gap-1.5 text-[#78847D] mb-1">
                <Calendar className="w-3.5 h-3.5" /> Listed
              </div>
              <p className="font-semibold text-[#17221D]">{timeAgo(listing.createdAt)}</p>
              <p className="text-[#78847D] mt-0.5">{listing.views} views</p>
            </div>
          </div>

          {/* Primary Actions */}
          {!isOwner ? (
            <div className="space-y-3 pt-1">
              <button
                onClick={() => (user ? setRequestOpen(true) : navigate('/login'))}
                disabled={listing.status !== 'available'}
                className="w-full rounded-full bg-[#145C45] hover:bg-[#0F4735] disabled:opacity-50 text-white font-semibold text-sm py-3.5 shadow-[0_12px_24px_-10px_rgba(20,92,69,0.5)] transition-all"
              >
                {listing.status === 'available' ? ctaLabel : `Currently ${listing.status}`}
              </button>

              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={handleChat}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-white hover:bg-[#F3F6F3] text-[#17221D] font-semibold text-sm py-3 border border-[#DCE5DE] transition-colors"
                >
                  <MessageSquare className="w-4 h-4 text-[#145C45]" />
                  Chat with Seller
                </button>
                <button
                  onClick={handleWishlist}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-white hover:bg-[#F3F6F3] text-[#17221D] font-semibold text-sm py-3 border border-[#DCE5DE] transition-colors"
                >
                  <Heart className={`w-4 h-4 ${saved ? 'fill-rose-500 text-rose-500' : ''}`} />
                  {saved ? 'Saved' : 'Save Item'}
                </button>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl bg-[#C8EF87]/25 border border-[#A7D95C]/40 p-4 flex items-center justify-between">
              <p className="text-sm font-semibold text-[#145C45]">This is your listing.</p>
              <Link to="/dashboard/listings" className="text-xs font-bold text-[#145C45] underline">
                Manage in Dashboard
              </Link>
            </div>
          )}

          {/* Seller Card */}
          <div className="cc-card rounded-2xl p-5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <Avatar user={listing.seller} size="lg" />
              <div>
                <div className="flex items-center gap-1.5">
                  <p className="font-display font-bold text-base text-[#17221D]">{listing.seller?.fullName}</p>
                  <VerificationBadge status={listing.seller?.verificationStatus} />
                </div>
                <p className="text-xs text-[#78847D]">
                  {listing.seller?.department} • {listing.seller?.yearOfStudy}
                </p>
                <div className="flex items-center gap-3 mt-1 text-xs">
                  <span className="inline-flex items-center gap-1 font-semibold text-[#17221D]">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    {listing.seller?.ratingAvg || 'New'}
                  </span>
                  <span className="text-[#78847D]">
                    {listing.seller?.completedExchanges || 0} exchanges
                  </span>
                </div>
              </div>
            </div>
          </div>

          {!isOwner && (
            <button
              onClick={() => setReportOpen(true)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#78847D] hover:text-rose-600 transition-colors"
            >
              <Flag className="w-3.5 h-3.5" />
              Report this listing
            </button>
          )}
          </div>
        </div>
      </div>

      {/* Related Listings */}
      {related.length > 0 && (
        <section className="mt-20">
          <h2 className="font-display font-extrabold text-2xl text-[#17221D] mb-6">
            More in {listing.category}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {related.map((item) => (
              <ListingCard key={item._id} listing={item} />
            ))}
          </div>
        </section>
      )}

      {/* Request Modal */}
      {requestOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-[#E6ECE7]">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display font-bold text-lg text-[#17221D]">{ctaLabel}</h3>
              <button onClick={() => setRequestOpen(false)} className="p-1.5 rounded-lg hover:bg-[#F3F6F3]">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={submitRequest} className="space-y-4">
              {['sell', 'rent', 'buy'].includes(listing.exchangeType) && (
                <div>
                  <label className="block text-xs font-semibold text-[#17221D] mb-1">Your Offer ($)</label>
                  <input
                    type="number"
                    min="0"
                    value={offerPrice}
                    onChange={(e) => setOfferPrice(e.target.value)}
                    className="w-full rounded-xl border border-[#DCE5DE] bg-[#F8FAF7] px-3.5 py-2.5 text-sm outline-none focus:border-[#145C45]"
                  />
                </div>
              )}
              {['rent', 'lend', 'borrow'].includes(listing.exchangeType) && (
                <div>
                  <label className="block text-xs font-semibold text-[#17221D] mb-1">Duration Needed</label>
                  <input
                    type="text"
                    placeholder="e.g. 2 weeks, until finals"
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    className="w-full rounded-xl border border-[#DCE5DE] bg-[#F8FAF7] px-3.5 py-2.5 text-sm outline-none focus:border-[#145C45]"
                  />
                </div>
              )}
              <div>
                <label className="block text-xs font-semibold text-[#17221D] mb-1">Message to {listing.seller?.fullName?.split(' ')[0]}</label>
                <textarea
                  required
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share when and where on campus you can meet..."
                  className="w-full rounded-xl border border-[#DCE5DE] bg-[#F8FAF7] px-3.5 py-2.5 text-sm outline-none focus:border-[#145C45]"
                />
              </div>
              <button
                type="submit"
                disabled={sending}
                className="w-full rounded-full bg-[#145C45] hover:bg-[#0F4735] text-white font-semibold text-sm py-3 disabled:opacity-60"
              >
                {sending ? 'Sending...' : 'Send Request'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Report Modal */}
      {reportOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-[#E6ECE7]">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display font-bold text-lg text-[#17221D]">Report Listing</h3>
              <button onClick={() => setReportOpen(false)} className="p-1.5 rounded-lg hover:bg-[#F3F6F3]">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={submitReport} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#17221D] mb-1">Reason</label>
                <select
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  className="w-full rounded-xl border border-[#DCE5DE] bg-[#F8FAF7] px-3.5 py-2.5 text-sm outline-none focus:border-[#145C45]"
                >
                  <option>Inaccurate description</option>
                  <option>Prohibited campus item</option>
                  <option>Suspicious pricing or scam</option>
                  <option>Harassment or spam</option>
                  <option>Missing pickup details</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#17221D] mb-1">Details (optional)</label>
                <textarea
                  rows={3}
                  value={reportDetails}
                  onChange={(e) => setReportDetails(e.target.value)}
                  placeholder="Provide any context for our moderators..."
                  className="w-full rounded-xl border border-[#DCE5DE] bg-[#F8FAF7] px-3.5 py-2.5 text-sm outline-none focus:border-[#145C45]"
                />
              </div>
              <button type="submit" className="w-full rounded-full bg-rose-600 hover:bg-rose-700 text-white font-semibold text-sm py-3">
                Submit Report
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
