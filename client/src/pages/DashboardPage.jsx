import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  CheckCircle2,
  Heart,
  Inbox,
  LayoutDashboard,
  MessageSquare,
  Package,
  Pencil,
  Plus,
  RefreshCw,
  Settings,
  ShieldCheck,
  Star,
  Trash2,
  X,
  XCircle,
} from 'lucide-react';
import api from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { CATEGORIES, CONDITIONS, EXCHANGE_TYPE_MAP, formatPrice, timeAgo } from '../lib/constants';
import Avatar from '../components/ui/Avatar';
import VerificationBadge from '../components/ui/VerificationBadge';

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'listings', label: 'My Listings', icon: Package },
  { id: 'requests', label: 'My Requests', icon: Inbox },
  { id: 'exchanges', label: 'My Exchanges', icon: RefreshCw },
  { id: 'reviews', label: 'Reviews', icon: Star },
  { id: 'settings', label: 'Profile Settings', icon: Settings },
];

export default function DashboardPage() {
  const { tab = 'overview' } = useParams();
  const navigate = useNavigate();
  const { user, setUser, wishlistIds } = useAuth();
  const toast = useToast();

  const [myListings, setMyListings] = useState([]);
  const [requests, setRequests] = useState({ incoming: [], outgoing: [] });
  const [exchanges, setExchanges] = useState([]);
  const [reviews, setReviews] = useState({ received: [], given: [] });
  const [loading, setLoading] = useState(true);

  const [reviewModal, setReviewModal] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [editListing, setEditListing] = useState(null);
  const [editSaving, setEditSaving] = useState(false);

  const [profileForm, setProfileForm] = useState({
    fullName: user?.fullName || '',
    bio: user?.bio || '',
    campusLocation: user?.campusLocation || '',
    department: user?.department || '',
  });
  const [verifyEmail, setVerifyEmail] = useState(user?.verificationEmail || user?.email || '');
  const [verifyNote, setVerifyNote] = useState('');

  const loadAll = async () => {
    setLoading(true);
    try {
      const [lRes, rRes, eRes, revRes] = await Promise.all([
        api.get('/listings/my'),
        api.get('/requests'),
        api.get('/exchanges'),
        api.get('/reviews/my'),
      ]);
      setMyListings(lRes.data.listings || []);
      setRequests(rRes.data || { incoming: [], outgoing: [] });
      setExchanges(eRes.data.exchanges || []);
      setReviews(revRes.data || { received: [], given: [] });
    } catch {
      // handled per section
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const updateListingStatus = async (id, status) => {
    try {
      await api.patch(`/listings/${id}`, { status });
      setMyListings((prev) => prev.map((l) => (l._id === id ? { ...l, status } : l)));
      toast.success(`Listing marked as ${status}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    }
  };

  const deleteListing = async (id) => {
    try {
      await api.delete(`/listings/${id}`);
      setMyListings((prev) => prev.filter((l) => l._id !== id));
      toast.success('Listing deleted');
    } catch {
      toast.error('Could not delete listing');
    }
  };

  const saveEditListing = async (e) => {
    e.preventDefault();
    if (!editListing) return;
    setEditSaving(true);
    try {
      const { data } = await api.patch(`/listings/${editListing._id}`, {
        title: editListing.title,
        description: editListing.description,
        category: editListing.category,
        condition: editListing.condition,
        price: Number(editListing.price) || 0,
        pickupLocation: editListing.pickupLocation,
      });
      setMyListings((prev) =>
        prev.map((l) => (l._id === editListing._id ? { ...l, ...data.listing } : l))
      );
      toast.success('Listing updated!');
      setEditListing(null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update listing');
    } finally {
      setEditSaving(false);
    }
  };

  const respondRequest = async (id, action) => {
    try {
      await api.patch(`/requests/${id}/respond`, { action });
      toast.success(`Request ${action}ed`);
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed');
    }
  };

  const confirmExchange = async (id) => {
    try {
      await api.patch(`/exchanges/${id}/confirm`);
      toast.success('Exchange handover confirmed!');
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not confirm exchange');
    }
  };

  const submitReview = async (e) => {
    e.preventDefault();
    try {
      await api.post('/reviews', { exchangeId: reviewModal._id, rating, comment });
      toast.success('Review submitted! Thank you for building campus trust.');
      setReviewModal(null);
      setComment('');
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not submit review');
    }
  };

  const saveProfile = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.patch('/auth/me', profileForm);
      setUser(data.user);
      toast.success('Profile updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile');
    }
  };

  const requestVerification = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/auth/verify-request', {
        collegeEmail: verifyEmail,
        note: verifyNote,
      });
      setUser(data.user);
      toast.success(data.message);
      setVerifyNote('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Verification request failed');
    }
  };

  const activeListings = myListings.filter((l) => l.status === 'available').length;
  const completedCount = exchanges.filter((e) => e.status === 'completed').length;
  const pendingIncoming = requests.incoming.filter((r) => r.status === 'pending').length;

  const profileChecks = [user?.fullName, user?.bio, user?.campusLocation, user?.verificationStatus === 'verified'];
  const completionPct = Math.round((profileChecks.filter(Boolean).length / profileChecks.length) * 100);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
        {/* Sidebar */}
        <aside className="lg:col-span-3">
          <div className="cc-card rounded-3xl p-5 sticky top-24 space-y-5">
            <div className="flex items-center gap-3 pb-4 border-b border-[#E6ECE7]">
              <Avatar user={user} size="md" />
              <div className="min-w-0">
                <p className="font-display font-bold text-sm text-[#17221D] truncate">{user?.fullName}</p>
                <p className="text-xs text-[#78847D] truncate">{user?.department}</p>
              </div>
            </div>

            <nav className="space-y-1">
              {TABS.map((t) => (
                <button
                  key={t.id}
                  onClick={() => navigate(t.id === 'overview' ? '/dashboard' : `/dashboard/${t.id}`)}
                  className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                    tab === t.id
                      ? 'bg-[#145C45] text-white font-semibold'
                      : 'text-[#5A6760] hover:bg-[#F3F6F3] hover:text-[#17221D]'
                  }`}
                >
                  <t.icon className="w-4 h-4 shrink-0" />
                  <span className="flex-1 text-left">{t.label}</span>
                  {t.id === 'requests' && pendingIncoming > 0 && (
                    <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-[#C8EF87] text-[#145C45] text-[11px] font-bold flex items-center justify-center">
                      {pendingIncoming}
                    </span>
                  )}
                </button>
              ))}
              <Link
                to="/messages"
                className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium text-[#5A6760] hover:bg-[#F3F6F3]"
              >
                <MessageSquare className="w-4 h-4" /> Messages
              </Link>
              <Link
                to="/wishlist"
                className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium text-[#5A6760] hover:bg-[#F3F6F3]"
              >
                <Heart className="w-4 h-4" /> Wishlist ({wishlistIds.size})
              </Link>
            </nav>
          </div>
        </aside>

        {/* Main Content */}
        <div className="lg:col-span-9 space-y-6">
          {tab === 'overview' && (
            <>
              <div className="cc-card rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-1.5">
                    <VerificationBadge status={user?.verificationStatus} showLabel />
                  </div>
                  <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[#17221D]">
                    Welcome back, {user?.fullName?.split(' ')[0]}
                  </h1>
                  <p className="text-sm text-[#78847D] mt-1">
                    Profile completion: <strong className="text-[#145C45]">{completionPct}%</strong> • {user?.college}
                  </p>
                </div>
                <Link
                  to="/create-listing"
                  className="inline-flex items-center gap-2 rounded-full bg-[#145C45] hover:bg-[#0F4735] text-white text-sm font-semibold px-5 py-3 self-start"
                >
                  <Plus className="w-4 h-4" /> New Listing
                </Link>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: 'Active Listings', value: activeListings, icon: Package, tint: 'bg-[#E8F6F0] text-[#145C45]' },
                  { label: 'Pending Requests', value: pendingIncoming, icon: Inbox, tint: 'bg-amber-50 text-amber-700' },
                  { label: 'Completed Exchanges', value: completedCount, icon: RefreshCw, tint: 'bg-sky-50 text-sky-700' },
                  { label: 'Wishlist Items', value: wishlistIds.size, icon: Heart, tint: 'bg-rose-50 text-rose-600' },
                ].map((stat) => (
                  <div key={stat.label} className="cc-card cc-card-hover rounded-2xl p-5 flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs font-semibold text-[#78847D]">{stat.label}</p>
                      <p className="font-display font-extrabold text-3xl text-[#145C45] mt-2 tabular-nums">{stat.value}</p>
                    </div>
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${stat.tint}`}>
                      <stat.icon className="w-4 h-4" />
                    </div>
                  </div>
                ))}
              </div>

              {user?.verificationStatus !== 'verified' && (
                <div className="rounded-2xl bg-[#C8EF87]/25 border border-[#A7D95C]/40 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <ShieldCheck className="w-5 h-5 text-[#145C45] mt-0.5 shrink-0" />
                    <div>
                      <p className="font-display font-bold text-sm text-[#17221D]">
                        Build trust with a Verified Student badge
                      </p>
                      <p className="text-xs text-[#4B5851] mt-0.5">
                        Current status: <strong className="capitalize">{user?.verificationStatus}</strong>. Submit your institutional email for admin review.
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => navigate('/dashboard/settings')}
                    className="rounded-full bg-[#145C45] text-white text-xs font-semibold px-4 py-2 shrink-0"
                  >
                    Verify Now
                  </button>
                </div>
              )}
            </>
          )}

          {tab === 'listings' && (
            <div className="cc-card rounded-3xl p-6">
              <div className="flex items-center justify-between mb-5">
                <h2 className="font-display font-bold text-xl text-[#17221D]">My Listings</h2>
                <Link to="/create-listing" className="text-sm font-semibold text-[#145C45] hover:underline">+ Add Listing</Link>
              </div>
              {loading ? (
                <p className="text-sm text-[#78847D] py-8 text-center">Loading listings...</p>
              ) : myListings.length === 0 ? (
                <p className="text-sm text-[#78847D] py-10 text-center">You haven't posted any listings yet.</p>
              ) : (
                <div className="divide-y divide-[#E6ECE7]">
                  {myListings.map((l) => (
                    <div key={l._id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex items-center gap-3.5 min-w-0">
                        <img
                          src={l.images?.[0] || 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=120&h=120&fit=crop'}
                          alt={l.title}
                          className="w-16 h-14 rounded-xl object-cover shrink-0 bg-[#EEF3EF]"
                        />
                        <div className="min-w-0">
                          <Link to={`/marketplace/${l._id}`} className="font-display font-bold text-sm text-[#17221D] hover:text-[#145C45] truncate block">
                            {l.title}
                          </Link>
                          <p className="text-xs text-[#78847D] mt-0.5">
                            {formatPrice(l)} • {EXCHANGE_TYPE_MAP[l.exchangeType]?.label} • {l.views} views
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <select
                          value={l.status}
                          onChange={(e) => updateListingStatus(l._id, e.target.value)}
                          className="rounded-lg border border-[#DCE5DE] bg-[#F8FAF7] px-2.5 py-1.5 text-xs font-semibold capitalize"
                        >
                          <option value="available">Available</option>
                          <option value="reserved">Reserved</option>
                          <option value="exchanged">Exchanged</option>
                          <option value="unavailable">Unavailable</option>
                        </select>
                        <button
                          onClick={() =>
                            setEditListing({
                              _id: l._id,
                              title: l.title,
                              description: l.description,
                              category: l.category,
                              condition: l.condition,
                              price: l.price ?? 0,
                              pickupLocation: l.pickupLocation || '',
                              exchangeType: l.exchangeType,
                            })
                          }
                          aria-label="Edit listing"
                          className="p-2 rounded-lg text-[#145C45] hover:bg-[#145C45]/10"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => deleteListing(l._id)}
                          aria-label="Delete listing"
                          className="p-2 rounded-lg text-rose-600 hover:bg-rose-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'requests' && (
            <div className="space-y-6">
              <div className="cc-card rounded-3xl p-6">
                <h2 className="font-display font-bold text-xl text-[#17221D] mb-4">Incoming Requests</h2>
                {requests.incoming.length === 0 ? (
                  <p className="text-sm text-[#78847D] py-6 text-center">No incoming requests yet.</p>
                ) : (
                  <div className="space-y-3">
                    {requests.incoming.map((r) => (
                      <div key={r._id} className="rounded-2xl border border-[#E6ECE7] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-sm text-[#17221D]">{r.requester?.fullName}</span>
                            <VerificationBadge status={r.requester?.verificationStatus} />
                            <span className="text-[11px] font-semibold uppercase px-2 py-0.5 rounded-full bg-[#F3F6F3] text-[#5A6760]">{r.status}</span>
                          </div>
                          <p className="text-xs font-semibold text-[#145C45]">{r.listing?.title} {r.offerPrice ? `• Offer: $${r.offerPrice}` : ''}</p>
                          <p className="text-xs text-[#5A6760]">{r.message}</p>
                        </div>
                        {r.status === 'pending' && (
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              onClick={() => respondRequest(r._id, 'accept')}
                              className="inline-flex items-center gap-1 rounded-full bg-[#145C45] text-white text-xs font-semibold px-4 py-2"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" /> Accept
                            </button>
                            <button
                              onClick={() => respondRequest(r._id, 'reject')}
                              className="inline-flex items-center gap-1 rounded-full border border-[#DCE5DE] text-[#5A6760] hover:bg-rose-50 hover:text-rose-600 text-xs font-semibold px-4 py-2"
                            >
                              <XCircle className="w-3.5 h-3.5" /> Decline
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="cc-card rounded-3xl p-6">
                <h2 className="font-display font-bold text-xl text-[#17221D] mb-4">Outgoing Requests</h2>
                {requests.outgoing.length === 0 ? (
                  <p className="text-sm text-[#78847D] py-6 text-center">You haven't sent any requests yet.</p>
                ) : (
                  <div className="space-y-3">
                    {requests.outgoing.map((r) => (
                      <div key={r._id} className="rounded-2xl border border-[#E6ECE7] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <p className="font-semibold text-sm text-[#17221D]">{r.listing?.title}</p>
                          <p className="text-xs text-[#78847D]">Sent to {r.owner?.fullName} • {timeAgo(r.createdAt)}</p>
                        </div>
                        <span className="text-xs font-bold uppercase px-3 py-1 rounded-full bg-[#F3F6F3] text-[#145C45] self-start sm:self-auto">
                          {r.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {tab === 'exchanges' && (
            <div className="cc-card rounded-3xl p-6">
              <h2 className="font-display font-bold text-xl text-[#17221D] mb-4">My Exchanges</h2>
              {exchanges.length === 0 ? (
                <p className="text-sm text-[#78847D] py-8 text-center">No scheduled or completed exchanges yet.</p>
              ) : (
                <div className="space-y-3">
                  {exchanges.map((ex) => {
                    const isProvider = ex.provider?._id === user?._id;
                    const partner = isProvider ? ex.receiver : ex.provider;
                    const myConfirmed = isProvider ? ex.providerConfirmed : ex.receiverConfirmed;
                    return (
                      <div key={ex._id} className="rounded-2xl bg-white border border-[#E6ECE7] p-5 space-y-4">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <div className="space-y-1">
                            <p className="font-display font-bold text-sm text-[#17221D]">{ex.listing?.title}</p>
                            <p className="text-xs text-[#78847D]">
                              With <strong className="text-[#17221D]">{partner?.fullName}</strong> • {ex.meetupLocation} • {ex.agreedPrice ? `$${ex.agreedPrice}` : 'Free'}
                            </p>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            {ex.status === 'scheduled' && !myConfirmed && (
                              <button
                                onClick={() => confirmExchange(ex._id)}
                                className="cc-btn-primary text-xs px-4 py-2"
                              >
                                Confirm Handover
                              </button>
                            )}
                            {ex.status === 'completed' && !ex.hasReviewed && (
                              <button
                                onClick={() => setReviewModal(ex)}
                                className="rounded-full bg-[#C8EF87] hover:bg-[#b8e273] text-[#145C45] text-xs font-bold px-4 py-2 transition-colors"
                              >
                                Leave Review
                              </button>
                            )}
                            {ex.hasReviewed && (
                              <span className="text-xs font-semibold text-[#20A477]">Reviewed ✓</span>
                            )}
                          </div>
                        </div>

                        {/* Visual dual-party handover timeline */}
                        <div className="grid grid-cols-3 gap-2 pt-3 border-t border-[#F1F5F2] text-[11px] font-semibold">
                          <div className="flex items-center gap-1.5 text-[#145C45]">
                            <span className="w-2 h-2 rounded-full bg-[#20A477]" />
                            Agreed
                          </div>
                          <div className={`flex items-center gap-1.5 ${ex.providerConfirmed && ex.receiverConfirmed ? 'text-[#145C45]' : 'text-[#78847D]'}`}>
                            <span className={`w-2 h-2 rounded-full ${ex.providerConfirmed && ex.receiverConfirmed ? 'bg-[#20A477]' : 'bg-amber-400'}`} />
                            {ex.providerConfirmed && ex.receiverConfirmed ? 'Both Confirmed' : 'Awaiting Handover'}
                          </div>
                          <div className={`flex items-center justify-end gap-1.5 ${ex.status === 'completed' ? 'text-[#145C45]' : 'text-[#9BA8A1]'}`}>
                            <span className={`w-2 h-2 rounded-full ${ex.status === 'completed' ? 'bg-[#20A477]' : 'bg-[#DCE5DE]'}`} />
                            {ex.status === 'completed' ? 'Completed' : 'Pending'}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {tab === 'reviews' && (
            <div className="cc-card rounded-3xl p-6 space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="font-display font-bold text-xl text-[#17221D]">Reviews</h2>
                <span className="text-xs font-semibold text-[#145C45] inline-flex items-center gap-1">
                  <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                  {user?.ratingAvg || 'New'} ({user?.ratingCount || 0} reviews)
                </span>
              </div>
              {reviews.received.length === 0 ? (
                <p className="text-sm text-[#78847D] py-8 text-center">No reviews received yet. Complete an exchange to earn your first review!</p>
              ) : (
                <div className="space-y-3">
                  {reviews.received.map((rev) => (
                    <div key={rev._id} className="rounded-2xl border border-[#E6ECE7] p-4 space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Avatar user={rev.reviewer} size="sm" />
                          <span className="text-sm font-bold text-[#17221D]">{rev.reviewer?.fullName}</span>
                        </div>
                        <span className="text-xs font-bold text-amber-500">{'★'.repeat(rev.rating)}</span>
                      </div>
                      <p className="text-sm text-[#4B5851]">{rev.comment}</p>
                      <p className="text-[11px] text-[#78847D]">Exchange: {rev.listing?.title}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'settings' && (
            <div className="space-y-6">
              {/* Student Verification Card */}
              <div className="cc-card rounded-3xl p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-display font-bold text-xl text-[#17221D]">Student Verification</h2>
                  <VerificationBadge status={user?.verificationStatus} showLabel size="md" />
                </div>
                <p className="text-sm text-[#5A6760]">
                  Accounts are never marked verified automatically. Submit an institutional email (.edu / .ac.*) to request admin verification.
                </p>
                {user?.verificationStatus !== 'verified' && (
                  <form onSubmit={requestVerification} className="space-y-3 pt-1">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="email"
                        required
                        value={verifyEmail}
                        onChange={(e) => setVerifyEmail(e.target.value)}
                        placeholder="you@university.edu"
                        className="rounded-xl border border-[#DCE5DE] bg-[#F8FAF7] px-3.5 py-2.5 text-sm outline-none focus:border-[#145C45]"
                      />
                      <input
                        type="text"
                        value={verifyNote}
                        onChange={(e) => setVerifyNote(e.target.value)}
                        placeholder="Optional note for reviewer"
                        className="rounded-xl border border-[#DCE5DE] bg-[#F8FAF7] px-3.5 py-2.5 text-sm outline-none focus:border-[#145C45]"
                      />
                    </div>
                    <button
                      type="submit"
                      className="rounded-full bg-[#145C45] hover:bg-[#0F4735] text-white text-xs font-semibold px-5 py-2.5"
                    >
                      {user?.verificationStatus === 'pending' ? 'Update Verification Request' : 'Submit for Verification'}
                    </button>
                  </form>
                )}
              </div>

              {/* Profile Edit Form */}
              <div className="cc-card rounded-3xl p-6">
                <h2 className="font-display font-bold text-xl text-[#17221D] mb-4">Profile Details</h2>
                <form onSubmit={saveProfile} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#17221D] mb-1">Full Name</label>
                      <input
                        value={profileForm.fullName}
                        onChange={(e) => setProfileForm((f) => ({ ...f, fullName: e.target.value }))}
                        className="w-full rounded-xl border border-[#DCE5DE] bg-[#F8FAF7] px-3.5 py-2.5 text-sm outline-none focus:border-[#145C45]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#17221D] mb-1">Department</label>
                      <input
                        value={profileForm.department}
                        onChange={(e) => setProfileForm((f) => ({ ...f, department: e.target.value }))}
                        className="w-full rounded-xl border border-[#DCE5DE] bg-[#F8FAF7] px-3.5 py-2.5 text-sm outline-none focus:border-[#145C45]"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#17221D] mb-1">Preferred Campus Location</label>
                    <input
                      value={profileForm.campusLocation}
                      onChange={(e) => setProfileForm((f) => ({ ...f, campusLocation: e.target.value }))}
                      placeholder="e.g. North Quad, Hostel B"
                      className="w-full rounded-xl border border-[#DCE5DE] bg-[#F8FAF7] px-3.5 py-2.5 text-sm outline-none focus:border-[#145C45]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#17221D] mb-1">Bio</label>
                    <textarea
                      rows={3}
                      value={profileForm.bio}
                      onChange={(e) => setProfileForm((f) => ({ ...f, bio: e.target.value }))}
                      className="w-full rounded-xl border border-[#DCE5DE] bg-[#F8FAF7] px-3.5 py-2.5 text-sm outline-none focus:border-[#145C45]"
                    />
                  </div>
                  <button type="submit" className="rounded-full bg-[#145C45] hover:bg-[#0F4735] text-white text-sm font-semibold px-6 py-2.5">
                    Save Changes
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Edit Listing Modal */}
      {editListing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-[#E6ECE7] max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display font-bold text-lg text-[#17221D]">Edit Listing</h3>
              <button
                onClick={() => setEditListing(null)}
                className="p-1.5 rounded-lg hover:bg-[#F3F6F3]"
                aria-label="Close edit modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={saveEditListing} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#17221D] mb-1">Title</label>
                <input
                  required
                  value={editListing.title}
                  onChange={(e) => setEditListing((p) => ({ ...p, title: e.target.value }))}
                  className="w-full rounded-xl border border-[#DCE5DE] bg-[#F8FAF7] px-3.5 py-2.5 text-sm outline-none focus:border-[#145C45]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#17221D] mb-1">Description</label>
                <textarea
                  required
                  rows={4}
                  value={editListing.description}
                  onChange={(e) => setEditListing((p) => ({ ...p, description: e.target.value }))}
                  className="w-full rounded-xl border border-[#DCE5DE] bg-[#F8FAF7] px-3.5 py-2.5 text-sm outline-none focus:border-[#145C45]"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#17221D] mb-1">Category</label>
                  <select
                    value={editListing.category}
                    onChange={(e) => setEditListing((p) => ({ ...p, category: e.target.value }))}
                    className="w-full rounded-xl border border-[#DCE5DE] bg-[#F8FAF7] px-3.5 py-2.5 text-sm outline-none focus:border-[#145C45]"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#17221D] mb-1">Condition</label>
                  <select
                    value={editListing.condition}
                    onChange={(e) => setEditListing((p) => ({ ...p, condition: e.target.value }))}
                    className="w-full rounded-xl border border-[#DCE5DE] bg-[#F8FAF7] px-3.5 py-2.5 text-sm outline-none focus:border-[#145C45]"
                  >
                    {CONDITIONS.map((c) => (
                      <option key={c.value} value={c.value}>{c.label}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {!['donate', 'lend', 'borrow'].includes(editListing.exchangeType) && (
                  <div>
                    <label className="block text-xs font-semibold text-[#17221D] mb-1">Price ($)</label>
                    <input
                      type="number"
                      min="0"
                      value={editListing.price}
                      onChange={(e) => setEditListing((p) => ({ ...p, price: e.target.value }))}
                      className="w-full rounded-xl border border-[#DCE5DE] bg-[#F8FAF7] px-3.5 py-2.5 text-sm outline-none focus:border-[#145C45]"
                    />
                  </div>
                )}
                <div className={['donate', 'lend', 'borrow'].includes(editListing.exchangeType) ? 'sm:col-span-2' : ''}>
                  <label className="block text-xs font-semibold text-[#17221D] mb-1">Pickup Location</label>
                  <input
                    required
                    value={editListing.pickupLocation}
                    onChange={(e) => setEditListing((p) => ({ ...p, pickupLocation: e.target.value }))}
                    className="w-full rounded-xl border border-[#DCE5DE] bg-[#F8FAF7] px-3.5 py-2.5 text-sm outline-none focus:border-[#145C45]"
                  />
                </div>
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditListing(null)}
                  className="flex-1 rounded-full border border-[#DCE5DE] py-2.5 text-sm font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={editSaving}
                  className="flex-1 rounded-full bg-[#145C45] hover:bg-[#0F4735] text-white py-2.5 text-sm font-semibold disabled:opacity-60"
                >
                  {editSaving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Review Modal */}
      {reviewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl">
            <h3 className="font-display font-bold text-lg text-[#17221D] mb-4">Leave a Review</h3>
            <form onSubmit={submitReview} className="space-y-4">
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    type="button"
                    key={n}
                    onClick={() => setRating(n)}
                    className={`w-10 h-10 rounded-xl font-bold ${
                      n <= rating ? 'bg-[#C8EF87] text-[#145C45]' : 'bg-[#F3F6F3] text-[#78847D]'
                    }`}
                  >
                    ★
                  </button>
                ))}
              </div>
              <textarea
                required
                rows={4}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share how your exchange went..."
                className="w-full rounded-xl border border-[#DCE5DE] bg-[#F8FAF7] px-3.5 py-2.5 text-sm outline-none focus:border-[#145C45]"
              />
              <div className="flex gap-2">
                <button type="button" onClick={() => setReviewModal(null)} className="flex-1 rounded-full border border-[#DCE5DE] py-2.5 text-sm font-semibold">Cancel</button>
                <button type="submit" className="flex-1 rounded-full bg-[#145C45] text-white py-2.5 text-sm font-semibold">Submit</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
