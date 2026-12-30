import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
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
} from 'lucide-react';
import api from '../lib/api';
import ListingCard from '../components/marketplace/ListingCard';
import ListingSkeleton from '../components/marketplace/ListingSkeleton';
import AnimatedCounter from '../components/ui/AnimatedCounter';

const CATEGORY_CARDS = [
  { name: 'Books & Notes', icon: BookOpen, desc: 'Textbooks & study packs', tint: 'bg-[#145C45]/8 text-[#145C45]' },
  { name: 'Electronics', icon: Laptop, desc: 'Calculators, audio & tech', tint: 'bg-sky-50 text-sky-700' },
  { name: 'Stationery', icon: PenTool, desc: 'Drafting kits & supplies', tint: 'bg-amber-50 text-amber-700' },
  { name: 'Lab Equipment', icon: FlaskConical, desc: 'Coats, goggles & Arduino', tint: 'bg-violet-50 text-violet-700' },
  { name: 'Bicycles & Transport', icon: Bike, desc: 'Cruisers, helmets & locks', tint: 'bg-[#20A477]/12 text-[#0F6E4E]' },
  { name: 'Hostel Essentials', icon: Home, desc: 'Lamps, kettles & decor', tint: 'bg-orange-50 text-orange-700' },
  { name: 'Clothing & Accessories', icon: Shirt, desc: 'Backpacks & jackets', tint: 'bg-rose-50 text-rose-700' },
  { name: 'Sports & Fitness', icon: Dumbbell, desc: 'Rackets, mats & gear', tint: 'bg-[#C8EF87]/40 text-[#145C45]' },
];

const DEMO_TESTIMONIALS = [
  {
    name: 'Priya Sharma',
    dept: 'Computer Science • 3rd Year',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&h=200&fit=crop&crop=faces',
    quote: 'I rented my Organic Chemistry notes and picked up a like-new desk lamp for free within two days of moving into Hostel B.',
    tag: 'Saved $110 this term',
  },
  {
    name: 'Daniel Okafor',
    dept: 'Mechanical Eng. • 2nd Year',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop&crop=faces',
    quote: 'Knowing everyone is verified through a campus email makes meeting near the library way safer than random classified apps.',
    tag: '5 completed exchanges',
  },
  {
    name: 'Elena Rostova',
    dept: 'Architecture • 4th Year',
    avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=200&h=200&fit=crop&crop=faces',
    quote: 'Passed my drafting kit and studio books to a freshman before graduation instead of letting them collect dust in storage.',
    tag: 'Zero waste graduate',
  },
];

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] },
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
      <section className="relative cc-grid-bg pt-12 pb-20 lg:pt-20 lg:pb-28">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-0 w-[520px] h-[520px] rounded-full bg-[#C8EF87]/25 blur-[110px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-40 -left-24 w-[420px] h-[420px] rounded-full bg-[#20A477]/12 blur-[100px]"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-6 space-y-7">
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="inline-flex items-center gap-2 rounded-full bg-white border border-[#E6ECE7] px-3.5 py-1.5 shadow-sm"
              >
                <span className="w-2 h-2 rounded-full bg-[#20A477]" />
                <span className="text-xs font-semibold text-[#145C45]">
                  Student-Only Circular Marketplace
                </span>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.06 }}
                className="font-display font-extrabold text-4xl sm:text-5xl lg:text-[54px] text-[#17221D] leading-[1.08] tracking-[-0.035em]"
              >
                Everything You Need for Campus.{' '}
                <span className="text-[#145C45]">Already Within Your Campus.</span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.14 }}
                className="text-base sm:text-lg text-[#5A6760] leading-relaxed max-w-xl"
              >
                Buy, sell, rent, borrow or share college essentials with students around you.
                Save money, reduce waste and make campus life better together.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.22 }}
                className="flex flex-wrap items-center gap-3.5 pt-1"
              >
                <Link
                  to="/marketplace"
                  className="inline-flex items-center gap-2 rounded-full bg-[#145C45] hover:bg-[#0F4735] text-white font-semibold text-sm sm:text-base px-7 py-3.5 shadow-[0_14px_28px_-10px_rgba(20,92,69,0.55)] hover:-translate-y-0.5 transition-all"
                >
                  Explore Marketplace
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/create-listing"
                  className="inline-flex items-center gap-2 rounded-full bg-white hover:bg-[#F1F5F2] text-[#17221D] font-semibold text-sm sm:text-base px-7 py-3.5 border border-[#DCE5DE] shadow-sm transition-all"
                >
                  Start Sharing
                </Link>
              </motion.div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.6, delay: 0.34 }}
                className="flex items-center gap-4 pt-3"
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
                <div className="text-xs text-[#5A6760] leading-snug">
                  <span className="font-semibold text-[#17221D] flex items-center gap-1">
                    Verified student community
                    <BadgeCheck className="w-3.5 h-3.5 text-[#20A477]" />
                  </span>
                  Buy • Sell • Rent • Borrow • Lend • Donate
                </div>
              </motion.div>
            </div>

            {/* Right Visual Composition */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6 relative"
            >
              <div className="relative mx-auto max-w-[540px]">
                {/* Main focal preview card */}
                <div className="bg-white rounded-[28px] border border-[#E6ECE7] shadow-[0_28px_64px_-20px_rgba(20,92,69,0.2)] overflow-hidden">
                  <div className="relative aspect-[16/10] overflow-hidden bg-[#EEF3EF]">
                    <img
                      src="https://images.unsplash.com/photo-1485965120184-e220f721d03e?w=1000&h=640&fit=crop"
                      alt="Trek hybrid campus bicycle"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-white/95 backdrop-blur-sm px-3 py-1 text-xs font-semibold text-[#145C45] shadow-sm">
                      <Sparkles className="w-3.5 h-3.5 text-[#20A477]" />
                      Featured on North Quad
                    </div>
                  </div>
                  <div className="p-5 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-xs font-semibold text-[#20A477] uppercase tracking-wider">Bicycles & Transport</p>
                      <h3 className="font-display font-bold text-lg text-[#17221D] mt-0.5">
                        Trek FX 2 Hybrid Campus Bike
                      </h3>
                      <div className="flex items-center gap-2 mt-1.5 text-xs text-[#78847D]">
                        <span className="font-medium text-[#17221D] inline-flex items-center gap-1">
                          Rohan K. <BadgeCheck className="w-3.5 h-3.5 text-[#20A477]" />
                        </span>
                        <span>•</span>
                        <span>South Commons Rack</span>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-display font-extrabold text-2xl text-[#145C45]">$165</p>
                      <span className="inline-block mt-1 rounded-full bg-[#C8EF87]/55 text-[#145C45] text-[11px] font-semibold px-2.5 py-0.5">
                        Good condition
                      </span>
                    </div>
                  </div>
                </div>

                {/* Floating card top-right */}
                <motion.div
                  animate={{ y: [0, -6, 0] }}
                  transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
                  className="hidden sm:flex items-center gap-3 absolute -top-6 -right-6 bg-white rounded-2xl border border-[#E6ECE7] shadow-[0_18px_40px_-14px_rgba(20,92,69,0.22)] p-3 pr-4"
                >
                  <img
                    src="https://images.unsplash.com/photo-1587145820266-a5951ee6f620?w=120&h=120&fit=crop"
                    alt="TI-84 calculator"
                    className="w-12 h-12 rounded-xl object-cover"
                  />
                  <div>
                    <p className="text-xs font-bold text-[#17221D]">TI-84 Plus CE</p>
                    <p className="text-[11px] text-[#20A477] font-semibold">For Sale • $58</p>
                  </div>
                </motion.div>

                {/* Floating card bottom-left */}
                <motion.div
                  animate={{ y: [0, 6, 0] }}
                  transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 0.6 }}
                  className="hidden sm:flex items-center gap-3 absolute -bottom-7 -left-7 bg-[#145C45] text-white rounded-2xl shadow-[0_20px_44px_-12px_rgba(20,92,69,0.45)] p-3.5 pr-5"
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
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6 relative z-10">
        <div className="bg-white rounded-3xl border border-[#E6ECE7] shadow-[0_12px_36px_-14px_rgba(20,92,69,0.12)] px-6 py-8 sm:px-10">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            <div>
              <p className="font-display font-extrabold text-3xl sm:text-4xl text-[#145C45]">
                <AnimatedCounter value={stats?.studentsJoined ?? 0} />
              </p>
              <p className="text-sm font-medium text-[#78847D] mt-1">Students joined</p>
            </div>
            <div>
              <p className="font-display font-extrabold text-3xl sm:text-4xl text-[#145C45]">
                <AnimatedCounter value={stats?.activeListings ?? 0} />
              </p>
              <p className="text-sm font-medium text-[#78847D] mt-1">Items listed</p>
            </div>
            <div>
              <p className="font-display font-extrabold text-3xl sm:text-4xl text-[#145C45]">
                <AnimatedCounter value={stats?.itemsExchanged ?? 0} />
              </p>
              <p className="text-sm font-medium text-[#78847D] mt-1">Completed exchanges</p>
            </div>
            <div>
              <p className="font-display font-extrabold text-3xl sm:text-4xl text-[#145C45]">
                <AnimatedCounter value={stats?.moneySaved ?? 0} prefix="$" />
              </p>
              <p className="text-sm font-medium text-[#78847D] mt-1">Exchanged value</p>
            </div>
          </div>
          <p className="text-[11px] text-[#78847D] mt-5 pt-4 border-t border-[#F1F5F2]">
            Live counts from the connected CampusCycle database (seeded with sample demo records).
          </p>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <div className="max-w-2xl mb-14">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#20A477] mb-3">How It Works</p>
          <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-[#17221D]">
            Circular campus living in three simple steps
          </h2>
          <p className="text-[#5A6760] mt-3 leading-relaxed">
            Built around the rhythms of college semesters — list once, chat directly, and hand off right on campus.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              step: '01',
              icon: Compass,
              title: 'Discover',
              desc: 'Find textbooks, electronics, bikes, and lab equipment available around your campus filtered by exchange type.',
            },
            {
              step: '02',
              icon: MessageSquare,
              title: 'Connect',
              desc: 'Chat directly in real time with verified students, ask questions, share photos, and agree on a meetup spot.',
            },
            {
              step: '03',
              icon: RefreshCw,
              title: 'Exchange',
              desc: 'Meet safely on campus, confirm the handover in your dashboard, leave a review, and give essentials a second life.',
            },
          ].map((item, idx) => (
            <motion.div
              key={item.step}
              variants={fadeUp}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, margin: '-60px' }}
              custom={idx}
              className="cc-card rounded-3xl p-7 relative overflow-hidden group"
            >
              <div className="flex items-center justify-between mb-8">
                <div className="w-12 h-12 rounded-2xl bg-[#145C45]/8 text-[#145C45] group-hover:bg-[#145C45] group-hover:text-[#C8EF87] flex items-center justify-center transition-colors">
                  <item.icon className="w-6 h-6" />
                </div>
                <span className="font-display font-extrabold text-3xl text-[#E6ECE7]">{item.step}</span>
              </div>
              <h3 className="font-display font-bold text-xl text-[#17221D] mb-2">{item.title}</h3>
              <p className="text-sm text-[#5A6760] leading-relaxed">{item.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* FEATURED CATEGORIES */}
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
            View all items <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {CATEGORY_CARDS.map((cat) => (
            <Link
              key={cat.name}
              to={`/marketplace?category=${encodeURIComponent(cat.name)}`}
              className="cc-card cc-card-hover rounded-2xl p-5 flex flex-col gap-3 group"
            >
              <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${cat.tint}`}>
                <cat.icon className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-display font-bold text-sm sm:text-base text-[#17221D] group-hover:text-[#145C45] transition-colors">
                  {cat.name}
                </h3>
                <p className="text-xs text-[#78847D] mt-0.5">{cat.desc}</p>
              </div>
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
        <div className="relative rounded-[32px] bg-[#145C45] text-white overflow-hidden px-7 py-14 sm:px-14 sm:py-16">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-24 w-96 h-96 rounded-full bg-[#C8EF87]/20 blur-[90px]"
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
                kept riding across campus prevents avoidable manufacturing waste and keeps student
                budgets lighter.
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
                { icon: TrendingUp, label: 'Items Reused', value: `${stats?.itemsReused ?? 0}+`, sub: 'Currently tracked in DB' },
                { icon: BadgeCheck, label: 'Campus Only', value: 'Verified', sub: 'Institutional email review' },
                { icon: Leaf, label: 'Zero Clutter', value: 'Local', sub: 'Walkable pickup points' },
              ].map((stat, i) => (
                <div
                  key={i}
                  className="rounded-2xl bg-white/8 border border-white/12 p-5 backdrop-blur-sm"
                >
                  <stat.icon className="w-5 h-5 text-[#C8EF87] mb-3" />
                  <p className="font-display font-extrabold text-2xl">{stat.value}</p>
                  <p className="text-xs font-semibold text-white/90 mt-0.5">{stat.label}</p>
                  <p className="text-[11px] text-white/60 mt-1 leading-snug">{stat.sub}</p>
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
          <span className="text-xs font-medium text-[#78847D] bg-white border border-[#E6ECE7] px-3 py-1 rounded-full self-start sm:self-auto">
            Demo sample testimonials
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
              className="cc-card rounded-3xl p-6 flex flex-col justify-between gap-5"
            >
              <div className="space-y-4">
                <div className="flex items-center gap-1 text-amber-400">
                  {Array.from({ length: 5 }).map((_, s) => (
                    <Star key={s} className="w-4 h-4 fill-current" />
                  ))}
                </div>
                <p className="text-sm text-[#17221D] leading-relaxed">“{t.quote}”</p>
              </div>
              <div className="flex items-center justify-between pt-4 border-t border-[#E6ECE7]">
                <div className="flex items-center gap-3">
                  <img src={t.avatar} alt={t.name} className="w-10 h-10 rounded-full object-cover" />
                  <div>
                    <p className="text-sm font-bold text-[#17221D]">{t.name}</p>
                    <p className="text-xs text-[#78847D]">{t.dept}</p>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
}
