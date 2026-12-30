import { useEffect, useState, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  LayoutGrid,
  List,
  Plus,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import api from '../lib/api';
import { CATEGORIES, CONDITIONS, EXCHANGE_TYPES } from '../lib/constants';
import ListingCard from '../components/marketplace/ListingCard';
import ListingSkeleton from '../components/marketplace/ListingSkeleton';

export default function MarketplacePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [listings, setListings] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('grid');
  const [mobileFilters, setMobileFilters] = useState(false);

  const [q, setQ] = useState(searchParams.get('q') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'all');
  const [exchangeType, setExchangeType] = useState(searchParams.get('exchangeType') || 'all');
  const [condition, setCondition] = useState(searchParams.get('condition') || 'all');
  const [minPrice, setMinPrice] = useState(searchParams.get('minPrice') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');
  const [sort, setSort] = useState(searchParams.get('sort') || 'newest');
  const [status, setStatus] = useState('available');
  const [page, setPage] = useState(1);

  const fetchListings = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (q.trim()) params.set('q', q.trim());
      if (category !== 'all') params.set('category', category);
      if (exchangeType !== 'all') params.set('exchangeType', exchangeType);
      if (condition !== 'all') params.set('condition', condition);
      if (minPrice !== '') params.set('minPrice', minPrice);
      if (maxPrice !== '') params.set('maxPrice', maxPrice);
      params.set('sort', sort);
      params.set('status', status);
      params.set('page', String(page));
      params.set('limit', '12');

      const { data } = await api.get(`/listings?${params.toString()}`);
      setListings(data.listings || []);
      setPagination(data.pagination || { total: 0, page: 1, totalPages: 1 });
    } catch {
      setListings([]);
    } finally {
      setLoading(false);
    }
  }, [q, category, exchangeType, condition, minPrice, maxPrice, sort, status, page]);

  useEffect(() => {
    const t = setTimeout(fetchListings, 180);
    return () => clearTimeout(t);
  }, [fetchListings]);

  const clearFilters = () => {
    setQ('');
    setCategory('all');
    setExchangeType('all');
    setCondition('all');
    setMinPrice('');
    setMaxPrice('');
    setStatus('available');
    setSort('newest');
    setPage(1);
    setSearchParams({});
  };

  const activeFilterCount = [
    category !== 'all',
    exchangeType !== 'all',
    condition !== 'all',
    minPrice !== '',
    maxPrice !== '',
    status !== 'available',
  ].filter(Boolean).length;

  const filterSidebarContent = (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="font-display font-bold text-sm text-[#17221D]">Filters</h3>
        {activeFilterCount > 0 && (
          <button
            onClick={clearFilters}
            className="text-xs font-semibold text-[#145C45] hover:underline"
          >
            Reset ({activeFilterCount})
          </button>
        )}
      </div>

      {/* Exchange Type */}
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-[#78847D] mb-2.5">
          Exchange Type
        </p>
        <div className="flex flex-wrap gap-1.5">
          <button
            onClick={() => { setExchangeType('all'); setPage(1); }}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
              exchangeType === 'all'
                ? 'bg-[#145C45] text-white border-[#145C45]'
                : 'bg-white text-[#5A6760] border-[#DCE5DE] hover:border-[#145C45]'
            }`}
          >
            All
          </button>
          {EXCHANGE_TYPES.map((t) => (
            <button
              key={t.value}
              onClick={() => { setExchangeType(t.value); setPage(1); }}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                exchangeType === t.value
                  ? 'bg-[#145C45] text-white border-[#145C45]'
                  : 'bg-white text-[#5A6760] border-[#DCE5DE] hover:border-[#145C45]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Category */}
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-[#78847D] mb-2.5">
          Category
        </p>
        <div className="space-y-1">
          <button
            onClick={() => { setCategory('all'); setPage(1); }}
            className={`w-full text-left px-3 py-2 rounded-xl text-sm font-medium transition-colors ${
              category === 'all'
                ? 'bg-[#145C45]/10 text-[#145C45] font-semibold'
                : 'text-[#5A6760] hover:bg-[#F3F6F3]'
            }`}
          >
            All Categories
          </button>
          {CATEGORIES.map((c) => (
            <button
              key={c}
              onClick={() => { setCategory(c); setPage(1); }}
              className={`w-full text-left px-3 py-2 rounded-xl text-sm font-medium transition-colors ${
                category === c
                  ? 'bg-[#145C45]/10 text-[#145C45] font-semibold'
                  : 'text-[#5A6760] hover:bg-[#F3F6F3]'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-[#78847D] mb-2.5">
          Price Range ($)
        </p>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            min="0"
            placeholder="Min"
            value={minPrice}
            onChange={(e) => { setMinPrice(e.target.value); setPage(1); }}
            className="w-full rounded-xl border border-[#DCE5DE] bg-[#F8FAF7] px-3 py-2 text-sm outline-none focus:border-[#145C45]"
          />
          <input
            type="number"
            min="0"
            placeholder="Max"
            value={maxPrice}
            onChange={(e) => { setMaxPrice(e.target.value); setPage(1); }}
            className="w-full rounded-xl border border-[#DCE5DE] bg-[#F8FAF7] px-3 py-2 text-sm outline-none focus:border-[#145C45]"
          />
        </div>
      </div>

      {/* Condition */}
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-[#78847D] mb-2.5">
          Condition
        </p>
        <select
          value={condition}
          onChange={(e) => { setCondition(e.target.value); setPage(1); }}
          className="w-full rounded-xl border border-[#DCE5DE] bg-[#F8FAF7] px-3 py-2.5 text-sm outline-none focus:border-[#145C45]"
        >
          <option value="all">Any condition</option>
          {CONDITIONS.map((c) => (
            <option key={c.value} value={c.value}>{c.label}</option>
          ))}
        </select>
      </div>

      {/* Availability */}
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-[#78847D] mb-2.5">
          Availability
        </p>
        <select
          value={status}
          onChange={(e) => { setStatus(e.target.value); setPage(1); }}
          className="w-full rounded-xl border border-[#DCE5DE] bg-[#F8FAF7] px-3 py-2.5 text-sm outline-none focus:border-[#145C45]"
        >
          <option value="available">Available now</option>
          <option value="all">Show all statuses</option>
        </select>
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#20A477] mb-1.5">
            Campus Marketplace
          </p>
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-[#17221D]">
            Explore campus listings
          </h1>
          <p className="text-sm text-[#78847D] mt-1">
            {pagination.total} {pagination.total === 1 ? 'item' : 'items'} circulating around campus
          </p>
        </div>
        <Link
          to="/create-listing"
          className="inline-flex items-center justify-center gap-2 rounded-full bg-[#145C45] hover:bg-[#0F4735] text-white text-sm font-semibold px-5 py-3 shadow-[0_10px_24px_-10px_rgba(20,92,69,0.5)] transition-all self-start md:self-auto"
        >
          <Plus className="w-4 h-4" />
          Post a Listing
        </Link>
      </div>

      {/* Quick Exchange-Type Discovery Strip */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-5 no-scrollbar">
        <button
          onClick={() => { setExchangeType('all'); setPage(1); }}
          className={`shrink-0 px-4 py-1.5 rounded-full text-xs font-semibold border transition-all ${
            exchangeType === 'all'
              ? 'bg-[#145C45] text-white border-[#145C45] shadow-sm'
              : 'bg-white/80 text-[#54635C] border-[#DCE5DE] hover:border-[#145C45] hover:text-[#145C45]'
          }`}
        >
          All Modes
        </button>
        {EXCHANGE_TYPES.map((t) => (
          <button
            key={t.value}
            onClick={() => { setExchangeType(t.value); setPage(1); }}
            className={`shrink-0 px-4 py-1.5 rounded-full text-xs font-semibold border transition-all ${
              exchangeType === t.value
                ? 'bg-[#145C45] text-white border-[#145C45] shadow-sm'
                : 'bg-white/80 text-[#54635C] border-[#DCE5DE] hover:border-[#145C45] hover:text-[#145C45]'
            }`}
          >
            {t.badge}
          </button>
        ))}
      </div>

      {/* Top Search & Controls */}
      <div className="cc-card rounded-2xl p-3 mb-7 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#78847D] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={q}
            onChange={(e) => { setQ(e.target.value); setPage(1); }}
            placeholder="Search textbooks, calculators, bikes, campus locations..."
            className="w-full rounded-xl bg-[#F8FAF7] focus:bg-white border border-transparent focus:border-[#145C45] outline-none pl-10 pr-9 py-2.5 text-sm transition-all"
          />
          {q && (
            <button
              type="button"
              onClick={() => { setQ(''); setPage(1); }}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-full text-[#78847D] hover:text-[#17221D] hover:bg-[#E6ECE7]/60 transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setMobileFilters(true)}
            className="lg:hidden inline-flex items-center gap-1.5 rounded-xl border border-[#DCE5DE] bg-white px-3.5 py-2.5 text-sm font-semibold text-[#17221D]"
          >
            <SlidersHorizontal className="w-4 h-4" />
            Filters {activeFilterCount > 0 ? `(${activeFilterCount})` : ''}
          </button>

          <select
            value={sort}
            onChange={(e) => { setSort(e.target.value); setPage(1); }}
            className="rounded-xl border border-[#DCE5DE] bg-white px-3.5 py-2.5 text-sm font-medium text-[#17221D] outline-none focus:border-[#145C45]"
          >
            <option value="newest">Newest first</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="popular">Most viewed</option>
          </select>

          <div className="hidden sm:flex items-center bg-[#F3F6F3] p-1 rounded-xl border border-[#E6ECE7]">
            <button
              onClick={() => setView('grid')}
              aria-label="Grid view"
              className={`p-1.5 rounded-lg transition-colors ${view === 'grid' ? 'bg-white text-[#145C45] shadow-sm' : 'text-[#78847D]'}`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setView('list')}
              aria-label="List view"
              className={`p-1.5 rounded-lg transition-colors ${view === 'list' ? 'bg-white text-[#145C45] shadow-sm' : 'text-[#78847D]'}`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Active Filter Chips */}
      {(activeFilterCount > 0 || q.trim()) && (
        <div className="flex flex-wrap items-center gap-2 mb-5">
          {q.trim() && (
            <button
              onClick={() => { setQ(''); setPage(1); }}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/85 backdrop-blur-md border border-white px-3 py-1 text-xs font-semibold text-[#145C45] shadow-xs hover:bg-rose-50 hover:text-rose-600 transition-colors"
            >
              Search: “{q.trim()}” <X className="w-3 h-3" />
            </button>
          )}
          {category !== 'all' && (
            <button
              onClick={() => { setCategory('all'); setPage(1); }}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/85 backdrop-blur-md border border-white px-3 py-1 text-xs font-semibold text-[#145C45] shadow-xs hover:bg-rose-50 hover:text-rose-600 transition-colors"
            >
              {category} <X className="w-3 h-3" />
            </button>
          )}
          {exchangeType !== 'all' && (
            <button
              onClick={() => { setExchangeType('all'); setPage(1); }}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#C8EF87]/65 backdrop-blur-md border border-white px-3 py-1 text-xs font-semibold text-[#145C45] shadow-xs hover:bg-rose-50 hover:text-rose-600 capitalize transition-colors"
            >
              {exchangeType} <X className="w-3 h-3" />
            </button>
          )}
          {condition !== 'all' && (
            <button
              onClick={() => { setCondition('all'); setPage(1); }}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/85 backdrop-blur-md border border-white px-3 py-1 text-xs font-semibold text-[#145C45] shadow-xs hover:bg-rose-50 hover:text-rose-600 capitalize transition-colors"
            >
              {condition} <X className="w-3 h-3" />
            </button>
          )}
          <button
            onClick={clearFilters}
            className="text-xs font-semibold text-[#78847D] hover:text-[#145C45] underline px-1"
          >
            Clear all
          </button>
        </div>
      )}

      {/* Main Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block lg:col-span-3">
          <div className="cc-card rounded-2xl p-5 sticky top-24">
            {filterSidebarContent}
          </div>
        </aside>

        {/* Listings Area */}
        <div className="lg:col-span-9">
          {loading ? (
            <ListingSkeleton count={6} />
          ) : listings.length === 0 ? (
            <div className="cc-card rounded-3xl p-14 text-center">
              <p className="font-display font-bold text-xl text-[#17221D]">No matching listings found</p>
              <p className="text-sm text-[#78847D] mt-2">Try adjusting your search keywords or clearing a few filters.</p>
              <button
                onClick={clearFilters}
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#145C45] text-white text-sm font-semibold px-6 py-2.5"
              >
                Clear All Filters
              </button>
            </div>
          ) : view === 'grid' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {listings.map((item) => (
                <ListingCard key={item._id} listing={item} view="grid" />
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {listings.map((item) => (
                <ListingCard key={item._id} listing={item} view="list" />
              ))}
            </div>
          )}

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-10">
              {Array.from({ length: pagination.totalPages }).map((_, i) => (
                <button
                  key={i}
                  onClick={() => setPage(i + 1)}
                  className={`w-9 h-9 rounded-full text-sm font-semibold transition-colors ${
                    page === i + 1
                      ? 'bg-[#145C45] text-white'
                      : 'bg-white border border-[#E6ECE7] text-[#17221D] hover:border-[#145C45]'
                  }`}
                >
                  {i + 1}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFilters && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setMobileFilters(false)} />
          <div className="relative ml-auto w-full max-w-xs bg-white h-full overflow-y-auto p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-[#E6ECE7]">
              <h2 className="font-display font-bold text-lg">Filter Listings</h2>
              <button onClick={() => setMobileFilters(false)} className="p-1.5 rounded-lg hover:bg-[#F3F6F3]">
                <X className="w-5 h-5" />
              </button>
            </div>
            {filterSidebarContent}
            <button
              onClick={() => setMobileFilters(false)}
              className="mt-8 w-full rounded-full bg-[#145C45] text-white text-sm font-semibold py-3"
            >
              Show {pagination.total} Results
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
