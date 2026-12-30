import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Check,
  Clock,
  Gift,
  HeartHandshake,
  MapPin,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
} from 'lucide-react';
import api from '../lib/api';
import ListingCard from '../components/marketplace/ListingCard';
import ListingSkeleton from '../components/marketplace/ListingSkeleton';

const MEETUP_SPOTS = [
  {
    id: 'library',
    name: 'Central Library Plaza',
    bestFor: 'Textbooks, calculators, laptops & study notes',
    hours: '8:00 AM – 9:30 PM',
    tip: 'Well-lit steps right beside campus security desk—ideal for quick daytime or evening handoffs.',
    image: 'https://images.unsplash.com/photo-1521587760476-6c12a4b040da?w=800&h=520&fit=crop',
  },
  {
    id: 'union',
    name: 'Student Union Café',
    bestFor: 'Electronics checks, headphones & camera demos',
    hours: '9:00 AM – 8:00 PM',
    tip: 'Plenty of indoor outlets so you can test chargers, audio gear, and screens before confirming.',
    image: 'https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=800&h=520&fit=crop',
  },
  {
    id: 'south',
    name: 'South Commons Bike Rack',
    bestFor: 'Bicycles, helmets, locks & sports gear',
    hours: '7:30 AM – 7:00 PM',
    tip: 'Open paved walkway with room to test-ride brakes, gears, and seat height safely.',
    image: 'https://images.unsplash.com/photo-1507035895480-2b3156c31fc8?w=800&h=520&fit=crop',
  },
  {
    id: 'lab',
    name: 'Innovation Lab Lobby',
    bestFor: 'Arduino kits, lab coats, goggles & drafting tools',
    hours: '9:00 AM – 6:30 PM',
    tip: 'Convenient for engineering and design students swapping project kits between classes.',
    image: 'https://images.unsplash.com/photo-1581092921461-eab62e97a780?w=800&h=520&fit=crop',
  },
];

const COMMUNITY_STORIES = [
  {
    name: 'Aarav Mehta',
    dept: 'Computer Science • 3rd Year',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop&crop=faces',
    title: '“Passing down my DSA notes became a semester tradition.”',
    body: 'Instead of tossing printed midterm solutions after CS204, listing them under Donate connected me with freshmen who still message when they pass the course.',
  },
  {
    name: 'Ananya Nair',
    dept: 'Electronics & Comm. • 4th Year',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&h=200&fit=crop&crop=faces',
    title: '“My Arduino kit helped three hackathon teams this year.”',
    body: 'Free lending lets me keep my hardware kit while making sure junior teams don’t spend extra money just to prototype over a 48-hour weekend.',
  },
  {
    name: 'Rohan Kapoor',
    dept: 'Mechanical Eng. • 2nd Year',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&h=200&fit=crop&crop=faces',
    title: '“Meeting at South Commons felt effortless and trustworthy.”',
    body: 'CampusCycle keeps communication clean and respectful. Every handover I’ve done took under five minutes between lectures.',
  },
];

const PLEDGE_ITEMS = [
  'I will describe item condition honestly and share real, clear photos.',
  'I will meet in well-lit, populated campus spots during reasonable hours.',
  'I will respect agreed prices, rental dates, and deposit returns.',
  'I will keep coordination respectful inside CampusCycle Messages.',
  'I will consider lending or donating items I no longer use.',
];

export default function CommunityPage() {
  const [stats, setStats] = useState(null);
  const [freeListings, setFreeListings] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loadingFree, setLoadingFree] = useState(true);
  const [activeSpot, setActiveSpot] = useState(MEETUP_SPOTS[0]);
  const [pledged, setPledged] = useState(new Set([0]));

  useEffect(() => {
    Promise.all([
      api.get('/listings/meta/stats'),
      api.get('/listings?exchangeType=donate,lend&limit=3'),
      api.get('/listings/meta/categories'),
    ])
      .then(([sRes, lRes, cRes]) => {
        setStats(sRes.data);
        setFreeListings(lRes.data.listings || []);
        setCategories(cRes.data.categories || []);
      })
      .catch(() => {})
      .finally(() => setLoadingFree(false));
  }, []);

  const togglePledge = (idx) => {
    setPledged((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  };

  return (
    <div className="overflow-hidden">
      {/* HERO */}
      <section className="relative cc-grid-bg pt-12 pb-16 lg:pt-20 lg:pb-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-[18%] w-[520px] h-[520px] rounded-full bg-[#C8EF87]/26 blur-[130px]"
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-6">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/85 backdrop-blur-md border border-[#DCE5DE] px-3.5 py-1.5 text-xs font-semibold text-[#145C45] shadow-xs">
              <HeartHandshake className="w-3.5 h-3.5 text-[#20A477]" />
              CampusCycle Community Hub
            </span>
            <h1 className="font-display font-extrabold text-[38px] sm:text-5xl lg:text-[58px] text-[#17221D] leading-[1.04] tracking-[-0.036em]">
              Built by Students.{' '}
              <span className="text-[#145C45]">Powered by Generosity.</span>
            </h1>
            <p className="text-base sm:text-lg text-[#4B5A53] leading-relaxed max-w-2xl">
              Explore live free donations, campus lending kits, trusted meetup spots, and the student
              stories keeping resources moving across every department.
            </p>

            {/* Real DB Snapshot Chips */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <div className="cc-card rounded-full px-4 py-2 flex items-center gap-2 text-xs font-semibold text-[#17221D]">
                <Users className="w-4 h-4 text-[#20A477]" />
                <span className="tabular-nums">{stats?.studentsJoined ?? 0}</span> students joined
              </div>
              <div className="cc-card rounded-full px-4 py-2 flex items-center gap-2 text-xs font-semibold text-[#17221D]">
                <Gift className="w-4 h-4 text-[#20A477]" />
                <span className="tabular-nums">{stats?.itemsReused ?? 0}</span> items reused or shared
              </div>
              <div className="cc-card rounded-full px-4 py-2 flex items-center gap-2 text-xs font-semibold text-[#17221D]">
                <BadgeCheck className="w-4 h-4 text-[#20A477]" />
                Live database snapshot
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FREE & LENDING SPOTLIGHT */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-9">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#20A477] mb-2">
              Generosity in Action
            </p>
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-[#17221D]">
              Free & Lending Spotlight
            </h2>
            <p className="text-sm text-[#4B5A53] mt-1">
              Live listings available to borrow or take home for free right now.
            </p>
          </div>
          <Link
            to="/explore?exchangeType=donate,lend"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#145C45] hover:gap-2.5 transition-all"
          >
            See all free & lend <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loadingFree ? (
          <ListingSkeleton count={3} />
        ) : freeListings.length === 0 ? (
          <div className="cc-card rounded-3xl p-10 text-center text-sm text-[#78847D]">
            No free or lending items posted right now. Be the first to share one!
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {freeListings.map((item) => (
              <ListingCard key={item._id} listing={item} />
            ))}
          </div>
        )}
      </section>

      {/* INTERACTIVE CAMPUS MEETUP SPOTS GUIDE */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="max-w-2xl mb-10">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#20A477] mb-2">Safe Handover Zones</p>
          <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-[#17221D]">
            Popular campus meetup spots
          </h2>
          <p className="text-sm text-[#4B5A53] mt-2">
            Public, well-lit landmarks recommended for calm, convenient exchanges.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-5 space-y-2.5">
            {MEETUP_SPOTS.map((spot) => {
              const active = activeSpot.id === spot.id;
              return (
                <button
                  key={spot.id}
                  onClick={() => setActiveSpot(spot)}
                  className={`w-full text-left rounded-2xl p-4 border transition-all flex items-start gap-3 ${
                    active
                      ? 'bg-[#145C45] text-white border-[#145C45] shadow-[0_14px_28px_-14px_rgba(20,92,69,0.5)]'
                      : 'cc-surface hover:border-[#145C45]/35 text-[#17221D]'
                  }`}
                >
                  <MapPin className={`w-4 h-4 shrink-0 mt-1 ${active ? 'text-[#C8EF87]' : 'text-[#20A477]'}`} />
                  <div>
                    <p className="font-display font-bold text-sm">{spot.name}</p>
                    <p className={`text-xs mt-0.5 ${active ? 'text-white/75' : 'text-[#78847D]'}`}>{spot.bestFor}</p>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-7">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeSpot.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22 }}
                className="cc-card rounded-[28px] overflow-hidden h-full flex flex-col"
              >
                <div className="relative aspect-[16/9] bg-[#EEF3EF]">
                  <img
                    src={activeSpot.image}
                    alt={activeSpot.name}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B2E23]/75 via-transparent to-transparent" />
                  <div className="absolute bottom-4 left-5 right-5 flex flex-wrap items-center justify-between gap-2 text-white">
                    <h3 className="font-display font-extrabold text-xl">{activeSpot.name}</h3>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/25 px-3 py-1 text-xs font-semibold">
                      <Clock className="w-3.5 h-3.5 text-[#C8EF87]" /> {activeSpot.hours}
                    </span>
                  </div>
                </div>
                <div className="p-6 space-y-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#20A477]">Why students meet here</p>
                  <p className="text-sm text-[#4B5A53] leading-relaxed">{activeSpot.tip}</p>
                  <p className="text-xs text-[#78847D] pt-2">
                    Best for: <strong className="text-[#17221D]">{activeSpot.bestFor}</strong>
                  </p>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* LIVE CATEGORY PULSE */}
      {categories.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="cc-card rounded-[32px] p-7 sm:p-10 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#20A477] mb-1">Active Right Now</p>
                <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-[#17221D]">
                  What students are sharing
                </h2>
              </div>
              <span className="text-xs text-[#78847D]">Counts from live database</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {categories.map((cat) => (
                <Link
                  key={cat._id}
                  to={`/explore?category=${encodeURIComponent(cat.name)}`}
                  className="rounded-2xl bg-white border border-[#E6ECE7] hover:border-[#145C45]/40 p-4 flex items-center justify-between gap-3 transition-all group"
                >
                  <div className="min-w-0">
                    <p className="font-display font-bold text-sm text-[#17221D] group-hover:text-[#145C45] truncate">
                      {cat.name}
                    </p>
                    <p className="text-xs text-[#78847D] tabular-nums mt-0.5">
                      {cat.listingCount} {cat.listingCount === 1 ? 'listing' : 'listings'}
                    </p>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-[#9BA8A1] group-hover:text-[#145C45] shrink-0" />
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* STUDENT STORIES (DEMO SPOTLIGHTS) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-10">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#20A477] mb-2">Voices on Campus</p>
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-[#17221D]">
              Student exchange stories
            </h2>
          </div>
          <span className="text-xs font-medium text-[#78847D] bg-white border border-[#E6ECE7] px-3 py-1 rounded-full self-start sm:self-auto">
            Demo spotlight content
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {COMMUNITY_STORIES.map((story) => (
            <article key={story.name} className="cc-card cc-card-hover rounded-3xl p-6 flex flex-col justify-between gap-5">
              <div className="space-y-3">
                <div className="flex items-center gap-0.5 text-amber-400">
                  {Array.from({ length: 5 }).map((_, i) => <Star key={i} className="w-3.5 h-3.5 fill-current" />)}
                </div>
                <h3 className="font-display font-bold text-lg text-[#17221D] leading-snug">{story.title}</h3>
                <p className="text-sm text-[#4B5A53] leading-relaxed">{story.body}</p>
              </div>
              <div className="flex items-center gap-3 pt-4 border-t border-[#E6ECE7]">
                <img src={story.avatar} alt={story.name} className="w-10 h-10 rounded-full object-cover ring-2 ring-white" />
                <div>
                  <p className="text-sm font-bold text-[#17221D]">{story.name}</p>
                  <p className="text-xs text-[#78847D]">{story.dept}</p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* INTERACTIVE GOOD NEIGHBOR PLEDGE */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <div className="cc-gloss-forest rounded-[36px] text-white p-7 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 space-y-4">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/15 px-3 py-1 text-xs font-semibold text-[#C8EF87]">
              <ShieldCheck className="w-3.5 h-3.5" />
              Community Standard
            </span>
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl leading-tight">
              The CampusCycle Good Neighbor Pledge
            </h2>
            <p className="text-sm text-white/80 leading-relaxed">
              Great communities run on small habits of trust. Check off the commitments you share ({pledged.size}/{PLEDGE_ITEMS.length}):
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link to="/create-listing" className="inline-flex items-center gap-2 rounded-full bg-[#C8EF87] hover:bg-[#b8e273] text-[#145C45] font-bold text-xs px-5 py-2.5 transition-colors">
                Start Sharing <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link to="/community-guidelines" className="inline-flex items-center gap-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white font-semibold text-xs px-5 py-2.5 border border-white/20">
                Full Guidelines
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-2.5">
            {PLEDGE_ITEMS.map((item, idx) => {
              const checked = pledged.has(idx);
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => togglePledge(idx)}
                  className={`w-full text-left flex items-center gap-3.5 rounded-2xl p-4 border transition-all ${
                    checked
                      ? 'bg-white/14 border-[#C8EF87]/55 text-white'
                      : 'bg-white/6 border-white/12 text-white/80 hover:bg-white/10'
                  }`}
                >
                  <span
                    className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 border transition-colors ${
                      checked ? 'bg-[#C8EF87] border-[#C8EF87] text-[#145C45]' : 'border-white/35'
                    }`}
                  >
                    {checked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                  </span>
                  <span className="text-sm leading-snug">{item}</span>
                </button>
              );
            })}
            {pledged.size === PLEDGE_ITEMS.length && (
              <p className="text-xs font-semibold text-[#C8EF87] inline-flex items-center gap-1.5 pt-2">
                <Sparkles className="w-3.5 h-3.5" /> Thanks for keeping campus safe, fair, and sustainable!
              </p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
