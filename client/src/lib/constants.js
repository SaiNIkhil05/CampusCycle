export const EXCHANGE_TYPES = [
  { value: 'sell', label: 'Sell', badge: 'For Sale', color: 'bg-[#145C45]/10 text-[#145C45] border-[#145C45]/15' },
  { value: 'buy', label: 'Buy', badge: 'Wanted', color: 'bg-amber-50 text-amber-800 border-amber-200/70' },
  { value: 'rent', label: 'Rent', badge: 'For Rent', color: 'bg-sky-50 text-sky-800 border-sky-200/70' },
  { value: 'borrow', label: 'Borrow', badge: 'Borrowing', color: 'bg-violet-50 text-violet-800 border-violet-200/70' },
  { value: 'lend', label: 'Lend', badge: 'Free Lend', color: 'bg-[#20A477]/12 text-[#0F6E4E] border-[#20A477]/20' },
  { value: 'donate', label: 'Donate', badge: 'Free', color: 'bg-[#C8EF87]/55 text-[#145C45] border-[#A7D95C]/50' },
];

export const EXCHANGE_TYPE_MAP = Object.fromEntries(EXCHANGE_TYPES.map((t) => [t.value, t]));

export const CONDITIONS = [
  { value: 'new', label: 'Brand New' },
  { value: 'like-new', label: 'Like New' },
  { value: 'good', label: 'Good' },
  { value: 'fair', label: 'Fair' },
];

export const CONDITION_MAP = Object.fromEntries(CONDITIONS.map((c) => [c.value, c.label]));

export const CATEGORIES = [
  'Books & Notes',
  'Electronics',
  'Stationery',
  'Lab Equipment',
  'Bicycles & Transport',
  'Hostel Essentials',
  'Clothing & Accessories',
  'Sports & Fitness',
];

export const YEARS_OF_STUDY = [
  '1st Year',
  '2nd Year',
  '3rd Year',
  '4th Year',
  'Graduate',
  'PhD',
];

export function formatPrice(listing) {
  if (!listing) return '';
  if (['donate', 'lend', 'borrow'].includes(listing.exchangeType) || !listing.price) {
    return listing.exchangeType === 'donate' ? 'Free' : listing.exchangeType === 'lend' ? 'Free to lend' : 'Negotiable';
  }
  if (listing.exchangeType === 'rent') {
    return `$${listing.price}${listing.rentalDuration ? ` / ${listing.rentalDuration.replace(/^Per\s+/i, '').toLowerCase()}` : ''}`;
  }
  return `$${listing.price}`;
}

export function timeAgo(dateString) {
  if (!dateString) return '';
  const diff = Date.now() - new Date(dateString).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(dateString).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function getInitials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');
}
