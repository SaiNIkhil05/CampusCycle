import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { CheckCircle2, Flag, Package, ShieldCheck, Trash2, Users, XCircle } from 'lucide-react';
import api from '../lib/api';
import { useToast } from '../context/ToastContext';
import VerificationBadge from '../components/ui/VerificationBadge';

const COLORS = ['#145C45', '#20A477', '#55B88E', '#8AD2A6', '#C8EF87', '#1E7056'];

export default function AdminPage() {
  const toast = useToast();
  const [tab, setTab] = useState('overview');
  const [overview, setOverview] = useState(null);
  const [users, setUsers] = useState([]);
  const [listings, setListings] = useState([]);
  const [reports, setReports] = useState([]);
  const [categories, setCategories] = useState([]);
  const [newCat, setNewCat] = useState('');
  const [userSearch, setUserSearch] = useState('');

  const loadData = async () => {
    try {
      const [oRes, uRes, lRes, rRes, cRes] = await Promise.all([
        api.get('/admin/overview'),
        api.get('/admin/users'),
        api.get('/admin/listings'),
        api.get('/admin/reports'),
        api.get('/admin/categories'),
      ]);
      setOverview(oRes.data);
      setUsers(uRes.data.users || []);
      setListings(lRes.data.listings || []);
      setReports(rRes.data.reports || []);
      setCategories(cRes.data.categories || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Admin data failed to load.');
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const updateUser = async (id, body) => {
    try {
      await api.patch(`/admin/users/${id}`, body);
      toast.success('User updated');
      loadData();
    } catch {
      toast.error('Failed to update user');
    }
  };

  const updateListing = async (id, body) => {
    try {
      await api.patch(`/admin/listings/${id}`, body);
      toast.success('Listing updated');
      loadData();
    } catch {
      toast.error('Failed to update listing');
    }
  };

  const resolveReport = async (id, status) => {
    try {
      await api.patch(`/admin/reports/${id}`, { status });
      toast.success(`Report marked ${status}`);
      loadData();
    } catch {
      toast.error('Failed to update report');
    }
  };

  const addCategory = async (e) => {
    e.preventDefault();
    if (!newCat.trim()) return;
    try {
      await api.post('/admin/categories', { name: newCat.trim() });
      setNewCat('');
      toast.success('Category created');
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not add category');
    }
  };

  const deleteCategory = async (id) => {
    try {
      await api.delete(`/admin/categories/${id}`);
      toast.success('Category removed');
      loadData();
    } catch {
      toast.error('Could not remove category');
    }
  };

  const m = overview?.metrics || {};

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-[#20A477]">
            <ShieldCheck className="w-4 h-4" /> Protected Admin Console
          </span>
          <h1 className="font-display font-extrabold text-3xl text-[#17221D] mt-1">CampusCycle Operations</h1>
        </div>
        <div className="flex flex-wrap gap-1.5 bg-white border border-[#E6ECE7] p-1 rounded-full">
          {[
            { id: 'overview', label: 'Overview' },
            { id: 'users', label: 'Users' },
            { id: 'listings', label: 'Listings' },
            { id: 'reports', label: `Reports (${m.pendingReports || 0})` },
            { id: 'categories', label: 'Categories' },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                tab === t.id ? 'bg-[#145C45] text-white' : 'text-[#5A6760] hover:text-[#17221D]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {tab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Registered Students', value: m.totalStudents || 0, icon: Users },
              { label: 'Verified Students', value: m.verifiedStudents || 0, icon: CheckCircle2 },
              { label: 'Total Listings', value: m.totalListings || 0, icon: Package },
              { label: 'Pending Reports', value: m.pendingReports || 0, icon: Flag },
            ].map((k) => (
              <div key={k.label} className="cc-card rounded-2xl p-5 flex items-start justify-between">
                <div>
                  <p className="text-xs font-semibold text-[#78847D]">{k.label}</p>
                  <p className="font-display font-extrabold text-3xl text-[#145C45] mt-2">{k.value}</p>
                </div>
                <k.icon className="w-5 h-5 text-[#20A477]" />
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="cc-card rounded-3xl p-6">
              <h2 className="font-display font-bold text-base text-[#17221D] mb-4">Listings by Category</h2>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={overview?.categoryBreakdown || []}>
                    <XAxis dataKey="name" tick={{ fontSize: 10 }} interval={0} angle={-18} textAnchor="end" height={60} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                      {(overview?.categoryBreakdown || []).map((_, i) => (
                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="cc-card rounded-3xl p-6">
              <h2 className="font-display font-bold text-base text-[#17221D] mb-4">Listings by Exchange Type</h2>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={overview?.exchangeTypeBreakdown || []}>
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                      {(overview?.exchangeTypeBreakdown || []).map((_, i) => (
                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'users' && (
        <div className="cc-surface rounded-3xl overflow-hidden">
          <div className="p-4 border-b border-[#E6ECE7] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="font-display font-bold text-sm text-[#17221D]">
              All Users ({users.length})
            </p>
            <input
              type="text"
              value={userSearch}
              onChange={(e) => setUserSearch(e.target.value)}
              placeholder="Search by name, email, or department..."
              className="cc-input sm:max-w-xs py-2"
            />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#F8FAF7] text-xs uppercase text-[#78847D] border-b border-[#E6ECE7]">
                <tr>
                  <th className="px-5 py-3.5">Student</th>
                  <th className="px-5 py-3.5">Department</th>
                  <th className="px-5 py-3.5">Verification</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F2]">
                {users
                  .filter((u) => {
                    if (!userSearch.trim()) return true;
                    const q = userSearch.toLowerCase();
                    return `${u.fullName} ${u.email} ${u.department}`.toLowerCase().includes(q);
                  })
                  .map((u) => (
                  <tr key={u._id}>
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-[#17221D]">{u.fullName}</p>
                      <p className="text-xs text-[#78847D]">{u.email}</p>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-[#5A6760]">{u.department}</td>
                    <td className="px-5 py-3.5">
                      <VerificationBadge status={u.verificationStatus} showLabel />
                    </td>
                    <td className="px-5 py-3.5 text-right space-x-2">
                      {u.verificationStatus !== 'verified' && (
                        <button
                          onClick={() => updateUser(u._id, { verificationStatus: 'verified' })}
                          className="rounded-full bg-[#145C45] text-white text-xs font-semibold px-3 py-1.5"
                        >
                          Verify
                        </button>
                      )}
                      {u.verificationStatus === 'pending' && (
                        <button
                          onClick={() => updateUser(u._id, { verificationStatus: 'rejected' })}
                          className="rounded-full border border-rose-200 text-rose-600 text-xs font-semibold px-3 py-1.5"
                        >
                          Reject
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'listings' && (
        <div className="cc-card rounded-3xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#F8FAF7] text-xs uppercase text-[#78847D] border-b border-[#E6ECE7]">
                <tr>
                  <th className="px-5 py-3.5">Listing</th>
                  <th className="px-5 py-3.5">Seller</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Moderation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F2]">
                {listings.map((l) => (
                  <tr key={l._id}>
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-[#17221D]">{l.title}</p>
                      <p className="text-xs text-[#78847D]">{l.category} • {l.exchangeType}</p>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-[#5A6760]">{l.seller?.fullName}</td>
                    <td className="px-5 py-3.5 text-xs font-bold capitalize">{l.status}</td>
                    <td className="px-5 py-3.5 text-right space-x-2">
                      <button
                        onClick={() => updateListing(l._id, { isFeatured: !l.isFeatured })}
                        className={`rounded-full text-xs font-semibold px-3 py-1 border ${
                          l.isFeatured ? 'bg-[#C8EF87] text-[#145C45] border-[#A7D95C]' : 'border-[#DCE5DE] text-[#5A6760]'
                        }`}
                      >
                        {l.isFeatured ? 'Featured' : 'Feature'}
                      </button>
                      {l.status !== 'removed' && (
                        <button
                          onClick={() => updateListing(l._id, { status: 'removed' })}
                          className="rounded-full text-xs font-semibold px-3 py-1 border border-rose-200 text-rose-600 hover:bg-rose-50"
                        >
                          Remove
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'reports' && (
        <div className="space-y-3">
          {reports.length === 0 ? (
            <div className="cc-card rounded-3xl p-10 text-center text-sm text-[#78847D]">No reports in queue.</div>
          ) : (
            reports.map((r) => (
              <div key={r._id} className="cc-card rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold uppercase px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800">{r.status}</span>
                    <span className="text-sm font-bold text-[#17221D]">{r.reason}</span>
                  </div>
                  <p className="text-xs text-[#5A6760]">
                    Target: <strong>{r.targetListing?.title || r.targetUser?.fullName}</strong> • Reported by {r.reporter?.fullName}
                  </p>
                  {r.details && <p className="text-xs text-[#78847D]">{r.details}</p>}
                </div>
                {r.status === 'pending' && (
                  <div className="flex gap-2 shrink-0">
                    <button
                      onClick={() => resolveReport(r._id, 'resolved')}
                      className="inline-flex items-center gap-1 rounded-full bg-[#145C45] text-white text-xs font-semibold px-4 py-2"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" /> Resolve
                    </button>
                    <button
                      onClick={() => resolveReport(r._id, 'dismissed')}
                      className="inline-flex items-center gap-1 rounded-full border border-[#DCE5DE] text-[#5A6760] text-xs font-semibold px-4 py-2"
                    >
                      <XCircle className="w-3.5 h-3.5" /> Dismiss
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'categories' && (
        <div className="cc-card rounded-3xl p-6 space-y-5">
          <form onSubmit={addCategory} className="flex gap-2">
            <input
              value={newCat}
              onChange={(e) => setNewCat(e.target.value)}
              placeholder="New category name..."
              className="flex-1 rounded-xl border border-[#DCE5DE] bg-[#F8FAF7] px-4 py-2.5 text-sm outline-none focus:border-[#145C45]"
            />
            <button type="submit" className="rounded-full bg-[#145C45] text-white text-sm font-semibold px-5 py-2.5">
              Add Category
            </button>
          </form>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {categories.map((c) => (
              <div key={c._id} className="rounded-2xl border border-[#E6ECE7] p-4 flex items-center justify-between">
                <span className="font-semibold text-sm text-[#17221D]">{c.name}</span>
                <button onClick={() => deleteCategory(c._id)} className="text-rose-500 hover:bg-rose-50 p-1.5 rounded-lg">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
