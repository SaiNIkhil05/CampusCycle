import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Bike,
  BookOpen,
  Compass,
  Dumbbell,
  FlaskConical,
  Home,
  Laptop,
  Leaf,
  MessageSquare,
  PenTool,
  Recycle,
  RefreshCw,
  Shirt,
  Sparkles,
  Star,
  TrendingUp,
  Users,
  Wallet,
} from 'lucide-react';
import api from '../lib/api';
import ListingCard from '../components/marketplace/ListingCard';
import ListingSkeleton from '../components/marketplace/ListingSkeleton';
import AnimatedCounter from '../components/ui/AnimatedCounter';

const COMPACT_CATEGORIES = [
  { name: 'Electronics', icon: Laptop, desc: 'Calculators, audio & study tech', tint: 'bg-sky-50 text-sky-700 border-sky-100' },
  { name: 'Stationery', icon: PenTool, desc: 'Drafting kits & studio tools', tint: 'bg-amber-50 text-amber-700 border-amber-100' },
  { name: 'Lab Equipment', icon: FlaskConical, desc: 'Lab coats, goggles & Arduino', tint: 'bg-violet-50 text-violet-700 border-violet-100' },
  { name: 'Hostel Essentials', icon: Home, desc: 'Desk lamps, kettles & decor', tint: 'bg-orange-50 text-orange-700 border-orange-100' },
  { name: 'Clothing & Accessories', icon: Shirt, desc: 'Backpacks, jackets & hoodies', tint: 'bg-rose-50 text-rose-700 border-rose-100' },
  { name: 'Sports & Fitness', icon: Dumbbell, desc: 'Rackets, mats & gym gear', tint: 'bg-[#E8F6F0] text-[#145C45] border-[#CBE9DA]' },
];

const DEMO_TESTIMONIALS = [
  {
    name: 'Priya Sharma',
    dept: 'Computer Science • 3rd Year',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&h=200&fit=crop&crop=faces',
    quote: 'I rented Organic Chemistry notes and picked up a like-new desk lamp for free within two days of moving into Hostel B.',
    tag: 'Demo story',
  },
  {
    name: 'Daniel Okafor',
    dept: 'Mechanical Eng. • 2nd Year',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop&crop=faces',
    quote: 'Knowing everyone is verified through a campus email makes meeting near the library far safer than random classified apps.',
    tag: 'Demo story',
  },
  {
    name: 'Elena Rostova',
    dept: 'Architecture • 4th Year',
    avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=200&h=200&fit=crop&crop=faces',
    quote: 'Passed my drafting kit and studio books to a freshman before graduation instead of letting them gather dust in storage.',
    tag: 'Demo story',
  },
];

const EXCHANGE_PILLS = ['Buy', 'Sell', 'Rent', 'Borrow', 'Lend', 'Donate'];

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.52, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] },
  }),
};

export default function LandingPage() {
  const [featured, setFeatured] = useState([]);
  const [loadingFeatured, setLoadingFeatured] = useState(true);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    Promise.all([
      api.get('/listings?featured=true&limit=6'),
      api.get('/listings/meta/stats'),
    ])
      .then(([listingsRes, statsRes]) => {
        setFeatured(listingsRes.data.listings || []);
        setStats(statsRes.data);
      })
      .catch(() => {})
      .finally(() => setLoadingFeatured(false));
  }, []);

  return (
    <div className="overflow-hidden">
      {/* HERO */}
      <section className="relative cc-grid-bg pt-10 pb-20 lg:pt-16 lg:pb-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 right-[4%] w-[540px] h-[540px] rounded-full bg-[#C8EF87]/28 blur-[120px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-36 -left-24 w-[420px] h-[420px] rounded-full bg-[#20A477]/14 blur-[110px]"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
            {/* Editorial Copy */}
            <div className="lg:col-span-6 space-y-6">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="inline-flex items-center gap-2 rounded-full bg-white/85 backdrop-blur-md border border-[#DCE5DE] px-3.5 py-1.5 shadow-xs"
              >
                <span className="w-2 h-2 rounded-full bg-[#20A477]" />
                <span className="text-xs font-semibold text-[#145C45]">
                  Your Campus. Your Community. Your Cycle.
                </span>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.06 }}
                className="font-display font-extrabold text-[40px] sm:text-5xl lg:text-[60px] text-[#17221D] leading-[1.04] tracking-[-0.038em]"
              >
                Your Campus Has{' '}
                <span className="text-[#145C45]">More to Offer.</span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.14 }}
                className="text-base sm:text-lg text-[#4B5A53] leading-relaxed max-w-lg"
              >
                Discover what your campus community has to share. Find essentials,
                exchange resources and give unused items a new purpose.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.22 }}
                className="flex flex-wrap items-center gap-3 pt-1"
              >
                <Link to="/marketplace" className="cc-btn-primary text-sm sm:text-[15px] px-7 py-3.5">
                  Explore Marketplace
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link to="/create-listing" className="cc-btn-secondary text-sm sm:text-[15px] px-7 py-3.5">
                  Start Sharing
                </Link>
              </motion.div>

              {/* Exchange mode strip */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.55, delay: 0.3 }}
                className="flex flex-wrap items-center gap-1.5 pt-2"
              >
                {EXCHANGE_PILLS.map((mode) => (
                  <Link
                    key={mode}
                    to={`/marketplace?exchangeType=${mode.toLowerCase()}`}
                    className="px-3 py-1 rounded-full text-[11px] font-semibold bg-white/75 border border-[#E6ECE7] text-[#4B5A53] hover:border-[#145C45] hover:text-[#145C45] transition-colors"
                  >
                    {mode}
                  </Link>
                ))}
              </motion.div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.6, delay: 0.36 }}
                className="flex items-center gap-3.5 pt-1"
              >
                <div className="flex -space-x-2.5">
                  {[
                    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=faces',
                    'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop&crop=faces',
                    'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop&crop=faces',
                    'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop&crop=faces',
                  ].map((src, i) => (
                    <img
                      key={i}
                      src={src}
                      alt="Verified campus student"
                      className="w-8 h-8 rounded-full object-cover ring-2 ring-[#F8FAF7]"
                    />
                  ))}
                </div>
                <p className="text-xs text-[#54635C] leading-snug">
                  <span className="font-semibold text-[#17221D] inline-flex items-center gap-1">
                    Verified student network
                    <BadgeCheck className="w-3.5 h-3.5 text-[#20A477]" />
                  </span>
                  <br />
                  Safe, walkable campus handovers
                </p>
              </motion.div>
            </div>

            {/* Asymmetric Visual Showcase Stage */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.68, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6 relative"
            >
              <div className="relative mx-auto max-w-[540px]">
                {/* Primary showcase card */}
                <div className="cc-card rounded-[28px] overflow-hidden shadow-[0_32px_70px_-22px_rgba(20,92,69,0.24)]">
                  <div className="relative aspect-[16/10] overflow-hidden bg-[#EEF3EF]">
                    <img
                      src="https://images.unsplash.com/photo-1485965120184-e220f721d03e?w=1000&h=640&fit=crop"
                      alt="Trek hybrid campus bicycle"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0F2A20]/45 via-transparent to-transparent" />
                    <div className="absolute top-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-white/92 backdrop-blur-md px-3 py-1 text-xs font-semibold text-[#145C45] shadow-sm">
                      <Sparkles className="w-3.5 h-3.5 text-[#20A477]" />
                      Featured on North Quad
                    </div>
                    <div className="absolute bottom-3.5 left-4 right-4 flex items-end justify-between text-white">
                      <div>
                        <p className="text-[11px] font-semibold text-[#C8EF87] uppercase tracking-wider">Bicycles & Transport</p>
                        <p className="font-display font-bold text-lg leading-snug">Trek FX 2 Hybrid Campus Bike</p>
                      </div>
                      <span className="font-display font-extrabold text-2xl bg-[#145C45]/85 backdrop-blur-md px-3.5 py-1 rounded-2xl border border-white/20">
                        $165
                      </span>
                    </div>
                  </div>
                  <div className="px-5 py-3.5 flex items-center justify-between gap-3 bg-white/90">
                    <div className="flex items-center gap-2.5 text-xs">
                      <img
                        src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop&crop=faces"
                        alt="Rohan K."
                        className="w-7 h-7 rounded-full object-cover"
                      />
                      <span className="font-semibold text-[#17221D] inline-flex items-center gap-1">
                        Rohan K. <BadgeCheck className="w-3.5 h-3.5 text-[#20A477]" />
                      </span>
                      <span className="text-[#78847D] hidden sm:inline">• South Commons Rack</span>
                    </div>
                    <Link
                      to="/marketplace"
                      className="text-xs font-semibold text-[#145C45] inline-flex items-center gap-1 hover:underline"
                    >
                      View <ArrowUpRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>

                {/* Floating card top-right */}
                <motion.div
                  animate={{ y: [0, -6, 0] }}
                  transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
                  className="hidden sm:flex items-center gap-3 absolute -top-6 -right-6 cc-card rounded-2xl p-2.5 pr-4 shadow-[0_20px_44px_-14px_rgba(20,92,69,0.24)]"
                >
                  <img
                    src="https://images.unsplash.com/photo-1587145820266-a5951ee6f620?w=120&h=120&fit=crop"
                    alt="TI-84 calculator"
                    className="w-11 h-11 rounded-xl object-cover"
                  />
                  <div>
                    <p className="text-xs font-bold text-[#17221D]">TI-84 Plus CE</p>
                    <p className="text-[11px] text-[#20A477] font-semibold">For Sale • $58</p>
                  </div>
                </motion.div>

                {/* Floating card bottom-left */}
                <motion.div
                  animate={{ y: [0, 6, 0] }}
                  transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut', delay: 0.6 }}
                  className="hidden sm:flex items-center gap-3 absolute -bottom-7 -left-7 cc-gloss-forest text-white rounded-2xl p-3.5 pr-5"
                >
                  <div className="w-10 h-10 rounded-xl bg-[#C8EF87] text-[#145C45] flex items-center justify-center shrink-0">
                    <Recycle className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold">Desk Lamp Donated</p>
                    <p className="text-[11px] text-white/75">Free pickup • Hostel B</p>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* STATS BAR */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-4 relative z-10">
        <div className="cc-card rounded-3xl px-6 py-7 sm:px-10">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-0 lg:divide-x lg:divide-[#E6ECE7]">
            {[
              { icon: Users, value: stats?.studentsJoined ?? 0, label: 'Students joined', prefix: '' },
              { icon: Compass, value: stats?.activeListings ?? 0, label: 'Items listed', prefix: '' },
              { icon: RefreshCw, value: stats?.itemsExchanged ?? 0, label: 'Completed exchanges', prefix: '' },
              { icon: Wallet, value: stats?.moneySaved ?? 0, label: 'Exchanged value', prefix: '$' },
            ].map((s, idx) => (
              <div key={s.label} className={idx === 0 ? 'lg:pr-8' : 'lg:px-8'}>
                <div className="flex items-center gap-2 text-[#20A477] mb-2">
                  <s.icon className="w-4 h-4" />
                  <span className="text-xs font-semibold text-[#78847D]">{s.label}</span>
                </div>
                <p className="font-display font-extrabold text-3xl sm:text-4xl text-[#145C45] tabular-nums">
                  <AnimatedCounter value={s.value} prefix={s.prefix} />
                </p>
              </div>
            ))}
          </div>
          <p className="text-[11px] text-[#78847D] mt-5 pt-4 border-t border-[#E6ECE7]/80">
            Live database metrics from CampusCycle (currently seeded with sample demo records).
          </p>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <div className="max-w-2xl mb-14">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#20A477] mb-3">How It Works</p>
          <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-[#17221D]">
            Circular campus living in three steps
          </h2>
          <p className="text-[#4B5A53] mt-3 leading-relaxed">
            Built around the rhythm of college semesters — discover what you need, chat directly, and exchange right on campus.
          </p>
        </div>

        <div className="relative grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              step: '01',
              icon: Compass,
              title: 'Discover',
              desc: 'Browse textbooks, calculators, bikes, and lab gear available around your campus filtered by exchange mode.',
            },
            {
              step: '02',
              icon: MessageSquare,
              title: 'Connect',
              desc: 'Chat in real time with verified students, ask questions, share photos, and pick a convenient campus meetup point.',
            },
            {
              step: '03',
              icon: RefreshCw,
              title: 'Exchange',
              desc: 'Meet safely, confirm the handover together inside your dashboard, leave a review, and extend every item’s lifecycle.',
            },
          ].map((item, idx) => (
            <motion.div
              key={item.step}
              variants={fadeUp}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, margin: '-60px' }}
              custom={idx}
              className="cc-card cc-card-hover rounded-3xl p-7 relative overflow-hidden group"
            >
              <div className="flex items-center justify-between mb-8">
                <div className="w-12 h-12 rounded-2xl bg-[#E8F6F0] text-[#145C45] group-hover:bg-[#145C45] group-hover:text-[#C8EF87] flex items-center justify-center transition-colors duration-200">
                  <item.icon className="w-5 h-5" />
                </div>
                <span className="font-display font-extrabold text-3xl text-[#DCE5DE] tabular-nums">{item.step}</span>
              </div>
              <h3 className="font-display font-bold text-xl text-[#17221D] mb-2">{item.title}</h3>
              <p className="text-sm text-[#4B5A53] leading-relaxed">{item.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* EDITORIAL BENTO CATEGORIES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#20A477] mb-2">Browse by Category</p>
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-[#17221D]">
              Essentials for every semester
            </h2>
          </div>
          <Link
            to="/marketplace"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#145C45] hover:gap-2.5 transition-all"
          >
            View all listings <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          {/* Editorial Photo Card 1 */}
          <Link
            to="/marketplace?category=Books+%26+Notes"
            className="md:col-span-6 group relative rounded-3xl overflow-hidden min-h-[220px] flex items-end p-6 shadow-[0_14px_34px_-16px_rgba(20,92,69,0.2)]"
          >
            <img
              src="https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=1000&h=560&fit=crop"
              alt="Books & Notes"
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B2E23]/88 via-[#0B2E23]/30 to-transparent" />
            <div className="relative flex items-end justify-between w-full text-white">
              <div>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#C8EF87] mb-1">
                  <BookOpen className="w-3.5 h-3.5" /> Most popular
                </span>
                <h3 className="font-display font-extrabold text-2xl">Books & Notes</h3>
                <p className="text-xs text-white/80 mt-0.5">Textbooks, exam prep guides & annotated summaries</p>
              </div>
              <span className="w-10 h-10 rounded-full bg-white/15 backdrop-blur-md flex items-center justify-center group-hover:bg-[#C8EF87] group-hover:text-[#145C45] transition-colors shrink-0">
                <ArrowUpRight className="w-4 h-4" />
              </span>
            </div>
          </Link>

          {/* Editorial Photo Card 2 */}
          <Link
            to="/marketplace?category=Bicycles+%26+Transport"
            className="md:col-span-6 group relative rounded-3xl overflow-hidden min-h-[220px] flex items-end p-6 shadow-[0_14px_34px_-16px_rgba(20,92,69,0.2)]"
          >
            <img
              src="https://images.unsplash.com/photo-1532298229144-0ec0c57515c7?w=1000&h=560&fit=crop"
              alt="Bicycles & Transport"
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B2E23]/88 via-[#0B2E23]/30 to-transparent" />
            <div className="relative flex items-end justify-between w-full text-white">
              <div>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#C8EF87] mb-1">
                  <Bike className="w-3.5 h-3.5" /> Campus commute
                </span>
                <h3 className="font-display font-extrabold text-2xl">Bicycles & Transport</h3>
                <p className="text-xs text-white/80 mt-0.5">Cruisers, helmets, U-locks & daily commuters</p>
              </div>
              <span className="w-10 h-10 rounded-full bg-white/15 backdrop-blur-md flex items-center justify-center group-hover:bg-[#C8EF87] group-hover:text-[#145C45] transition-colors shrink-0">
                <ArrowUpRight className="w-4 h-4" />
              </span>
            </div>
          </Link>

          {/* 6 Compact Personality Cards */}
          {COMPACT_CATEGORIES.map((cat) => (
            <Link
              key={cat.name}
              to={`/marketplace?category=${encodeURIComponent(cat.name)}`}
              className="md:col-span-4 cc-card cc-card-hover rounded-2xl p-5 flex items-center justify-between gap-4 group"
            >
              <div className="flex items-center gap-4 min-w-0">
                <div className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 ${cat.tint}`}>
                  <cat.icon className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-display font-bold text-[15px] text-[#17221D] group-hover:text-[#145C45] transition-colors truncate">
                    {cat.name}
                  </h3>
                  <p className="text-xs text-[#78847D] truncate">{cat.desc}</p>
                </div>
              </div>
              <ArrowUpRight className="w-4 h-4 text-[#99A8A0] group-hover:text-[#145C45] shrink-0 transition-colors" />
            </Link>
          ))}
        </div>
      </section>

      {/* FEATURED LISTINGS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#20A477] mb-2">Fresh on Campus</p>
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-[#17221D]">
              Featured listings
            </h2>
          </div>
          <Link
            to="/marketplace"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#145C45] hover:gap-2.5 transition-all"
          >
            Explore marketplace <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loadingFeatured ? (
          <ListingSkeleton count={6} />
        ) : featured.length === 0 ? (
          <div className="cc-card rounded-3xl p-12 text-center">
            <p className="text-[#78847D]">No featured listings yet. Seed the database or create your first listing!</p>
            <Link to="/create-listing" className="inline-flex items-center gap-2 mt-4 text-sm font-semibold text-[#145C45] hover:underline">
              List an item <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {featured.map((listing) => (
              <ListingCard key={listing._id} listing={listing} />
            ))}
          </div>
        )}
      </section>

      {/* SUSTAINABILITY SECTION */}
      <section id="about" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24">
        <div className="relative rounded-[32px] cc-gloss-forest text-white overflow-hidden px-7 py-14 sm:px-14 sm:py-16">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-24 w-96 h-96 rounded-full bg-[#C8EF87]/22 blur-[95px]"
          />
          <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/15 px-3.5 py-1 text-xs font-semibold text-[#C8EF87]">
                <Leaf className="w-3.5 h-3.5" />
                Campus Sustainability
              </div>
              <h2 className="font-display font-extrabold text-3xl sm:text-5xl leading-tight">
                Small Exchanges. <span className="text-[#C8EF87]">Big Impact.</span>
              </h2>
              <p className="text-white/80 text-base leading-relaxed max-w-xl">
                Every textbook passed down, every calculator rented for finals week, and every bicycle
                kept riding across campus keeps good resources circulating instead of sitting unused in storage.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  to="/marketplace?exchangeType=donate"
                  className="inline-flex items-center gap-2 rounded-full bg-[#C8EF87] hover:bg-[#b8e273] text-[#145C45] font-bold text-sm px-6 py-3 transition-colors"
                >
                  Browse Free Items
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-2 rounded-full bg-white/10 hover:bg-white/20 text-white font-semibold text-sm px-6 py-3 border border-white/20 transition-colors"
                >
                  Join Your Campus
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5 grid grid-cols-2 gap-4">
              {[
                { icon: Recycle, label: 'Reuse First', value: '6 Modes', sub: 'Buy, sell, rent, borrow, lend, donate' },
                { icon: TrendingUp, label: 'Items Reused', value: `${stats?.itemsReused ?? 0}`, sub: 'Tracked in database' },
                { icon: BadgeCheck, label: 'Campus Only', value: 'Verified', sub: 'Institutional email review' },
                { icon: Leaf, label: 'Walkable', value: 'Local', sub: 'Zero shipping emissions' },
              ].map((stat, i) => (
                <div
                  key={i}
                  className="rounded-2xl bg-white/8 border border-white/14 p-5 backdrop-blur-sm hover:bg-white/12 transition-colors"
                >
                  <stat.icon className="w-5 h-5 text-[#C8EF87] mb-3" />
                  <p className="font-display font-extrabold text-2xl tabular-nums">{stat.value}</p>
                  <p className="text-xs font-semibold text-white/95 mt-0.5">{stat.label}</p>
                  <p className="text-[11px] text-white/65 mt-1 leading-snug">{stat.sub}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section id="community" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-10">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#20A477] mb-2">Student Voices</p>
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-[#17221D]">
              Loved by students across campus
            </h2>
          </div>
          <span className="text-xs font-medium text-[#78847D] bg-white/90 border border-[#E6ECE7] px-3 py-1 rounded-full self-start sm:self-auto">
            Sample demo testimonials
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {DEMO_TESTIMONIALS.map((t, i) => (
            <motion.div
              key={t.name}
              variants={fadeUp}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, margin: '-40px' }}
              custom={i}
              className="cc-card cc-card-hover rounded-3xl p-6 flex flex-col justify-between gap-5"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-0.5 text-amber-400">
                    {Array.from({ length: 5 }).map((_, s) => (
                      <Star key={s} className="w-4 h-4 fill-current" />
                    ))}
                  </div>
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-[#78847D]">{t.tag}</span>
                </div>
                <p className="text-sm text-[#17221D] leading-relaxed">“{t.quote}”</p>
              </div>
              <div className="flex items-center gap-3 pt-4 border-t border-[#E6ECE7]">
                <img src={t.avatar} alt={t.name} className="w-10 h-10 rounded-full object-cover ring-2 ring-white" />
                <div>
                  <p className="text-sm font-bold text-[#17221D]">{t.name}</p>
                  <p className="text-xs text-[#78847D]">{t.dept}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
}
