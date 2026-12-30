import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  BookOpen,
  Compass,
  Handshake,
  HeartHandshake,
  Leaf,
  Lightbulb,
  Recycle,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Users,
  Wallet,
} from 'lucide-react';
import api from '../lib/api';
import AnimatedCounter from '../components/ui/AnimatedCounter';

const CORE_VALUES = [
  {
    icon: Users,
    title: 'Community First',
    desc: 'Every exchange strengthens the bond between seniors passing knowledge down and newcomers finding their footing on campus.',
    span: 'md:col-span-7',
    tone: 'bg-[#E8F6F0]/80 border-[#CBE9DA] text-[#145C45]',
    accent: 'bg-[#145C45] text-[#C8EF87]',
  },
  {
    icon: Leaf,
    title: 'Sustainability',
    desc: 'Circular reuse replaces one-semester disposability—keeping textbooks, lamps, bikes, and electronics in active circulation.',
    span: 'md:col-span-5',
    tone: 'bg-white border-[#E6ECE7] text-[#17221D]',
    accent: 'bg-[#C8EF87]/65 text-[#145C45]',
  },
  {
    icon: Wallet,
    title: 'Accessibility',
    desc: 'College essentials shouldn’t lock students out. Affordable sales, semester rentals, free lending, and donations keep budgets fair.',
    span: 'md:col-span-4',
    tone: 'bg-white border-[#E6ECE7] text-[#17221D]',
    accent: 'bg-sky-50 text-sky-700',
  },
  {
    icon: ShieldCheck,
    title: 'Trust',
    desc: 'Institutional email verification, honest condition notes, dual-party confirmations, and post-exchange reviews protect every handover.',
    span: 'md:col-span-4',
    tone: 'bg-[#F4F8F5] border-[#DCE5DE] text-[#17221D]',
    accent: 'bg-[#20A477]/15 text-[#0F6E4E]',
  },
  {
    icon: Handshake,
    title: 'Collaboration',
    desc: 'From borrowing an Arduino kit for a weekend hackathon to sharing annotated lab notes, campus thrives when students cooperate.',
    span: 'md:col-span-4',
    tone: 'bg-white border-[#E6ECE7] text-[#17221D]',
    accent: 'bg-amber-50 text-amber-700',
  },
  {
    icon: Lightbulb,
    title: 'Innovation',
    desc: 'Thoughtful technology should make sustainable choices feel effortless—faster than shipping, friendlier than classified ads.',
    span: 'md:col-span-12',
    tone: 'cc-gloss-forest border-white/10 text-white',
    accent: 'bg-[#C8EF87] text-[#145C45]',
    dark: true,
  },
];

const VISION_HORIZONS = [
  {
    phase: 'Now',
    title: 'One Trusted Campus Hub',
    desc: 'Six clear exchange modes—buy, sell, rent, borrow, lend, and donate—built around walkable pickup landmarks and live messaging.',
  },
  {
    phase: 'Next',
    title: 'Zero-Waste Move-Out Weeks',
    desc: 'Coordinated end-of-semester cycles where graduating batches effortlessly hand essentials directly to incoming students.',
  },
  {
    phase: 'Long Term',
    title: 'A Culture of Everyday Reuse',
    desc: 'A connected generation of resourceful campuses where checking CampusCycle first is second nature before buying brand new.',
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

export default function AboutPage() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api
      .get('/listings/meta/stats')
      .then(({ data }) => setStats(data))
      .catch(() => {});
  }, []);

  return (
    <div className="overflow-hidden">
      {/* SECTION 1: CINEMATIC HERO */}
      <section className="relative cc-grid-bg pt-12 pb-20 lg:pt-20 lg:pb-28">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-[10%] w-[520px] h-[520px] rounded-full bg-[#C8EF87]/25 blur-[130px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 right-[6%] w-[420px] h-[420px] rounded-full bg-[#20A477]/14 blur-[120px]"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
            <div className="lg:col-span-6 space-y-6">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="inline-flex items-center gap-2 rounded-full bg-white/85 backdrop-blur-md border border-[#DCE5DE] px-3.5 py-1.5 shadow-xs"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#20A477]" />
                <span className="text-xs font-semibold text-[#145C45]">About CampusCycle</span>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.06 }}
                className="font-display font-extrabold text-[38px] sm:text-5xl lg:text-[58px] text-[#17221D] leading-[1.04] tracking-[-0.036em]"
              >
                Good Things Deserve{' '}
                <span className="text-[#145C45]">More Than One Owner.</span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.14 }}
                className="text-base sm:text-lg text-[#4B5A53] leading-relaxed max-w-xl"
              >
                We believe the best campus communities are built by sharing more, wasting less
                and helping each other move forward.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.48, delay: 0.22 }}
                className="flex flex-wrap gap-3 pt-2"
              >
                <Link to="/explore" className="cc-btn-primary text-sm px-7 py-3.5">
                  Explore Marketplace
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link to="/how-it-works" className="cc-btn-secondary text-sm px-7 py-3.5">
                  See How It Works
                </Link>
              </motion.div>
            </div>

            {/* Layered Editorial Photo Collage */}
            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6 relative"
            >
              <div className="relative grid grid-cols-12 gap-4 items-center">
                <div className="col-span-7 relative rounded-[28px] overflow-hidden border border-white/80 shadow-[0_28px_64px_-22px_rgba(20,92,69,0.28)] aspect-[4/5]">
                  <img
                    src="https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=900&h=1100&fit=crop"
                    alt="University campus architecture and students"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B2E23]/65 via-transparent to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4 text-white">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-[#C8EF87]">Student Ecosystem</p>
                    <p className="font-display font-bold text-base mt-0.5 leading-snug">
                      Every hostel, library & studio connected in one cycle.
                    </p>
                  </div>
                </div>

                <div className="col-span-5 space-y-4">
                  <div className="rounded-[24px] overflow-hidden border border-white/80 shadow-[0_20px_44px_-18px_rgba(20,92,69,0.24)] aspect-square">
                    <img
                      src="https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=600&h=600&fit=crop"
                      alt="Shared textbooks and notes"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="cc-card rounded-2xl p-4 space-y-2">
                    <div className="flex items-center gap-2 text-[#145C45]">
                      <div className="w-7 h-7 rounded-lg bg-[#C8EF87]/65 flex items-center justify-center">
                        <Recycle className="w-4 h-4" />
                      </div>
                      <span className="text-xs font-bold">Circular Handover</span>
                    </div>
                    <p className="text-[11px] text-[#54635C] leading-snug">
                      Items move directly from graduating students to the next incoming class.
                    </p>
                  </div>
                </div>

                {/* Floating mini exchange badge */}
                <motion.div
                  animate={{ y: [0, -6, 0] }}
                  transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut' }}
                  className="hidden sm:flex items-center gap-2.5 absolute -bottom-5 left-1/2 -translate-x-1/2 cc-card rounded-full px-4 py-2 shadow-[0_18px_40px_-14px_rgba(20,92,69,0.25)] whitespace-nowrap"
                >
                  <BadgeCheck className="w-4 h-4 text-[#20A477]" />
                  <span className="text-xs font-semibold text-[#17221D]">
                    Built around verified campus communities
                  </span>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* SECTION 2: OUR STORY */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#20A477]">Our Story</p>
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-[#17221D] leading-tight">
              Born From a Simple Observation.
            </h2>
            <p className="text-base text-[#4B5A53] leading-relaxed">
              Every semester, the exact same story repeats across college hostels and classrooms.
              Students buy textbooks, scientific calculators, lab coats, drafting boards, desk lamps,
              and bicycles—only to leave them gathering dust the moment finals end.
            </p>
            <p className="text-base text-[#4B5A53] leading-relaxed">
              Just one floor down, another student spends full retail price ordering the exact same
              items online. CampusCycle bridges that gap by turning scattered group-chat messages and
              bulletin boards into one trusted, structured campus exchange.
            </p>

            {/* Problem vs Cycle Diagram */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
              <div className="rounded-2xl bg-white border border-[#E6ECE7] p-5 space-y-2">
                <span className="inline-block text-[10px] font-bold uppercase tracking-wider text-rose-700 bg-rose-50 px-2.5 py-0.5 rounded-full">
                  Before CampusCycle
                </span>
                <p className="font-display font-bold text-sm text-[#17221D]">Buy New → Use Once → Shelf</p>
                <p className="text-xs text-[#78847D] leading-relaxed">
                  High semester costs, duplicate purchases, messy move-outs, and wasted usable gear.
                </p>
              </div>
              <div className="rounded-2xl bg-[#E8F6F0]/80 border border-[#CBE9DA] p-5 space-y-2">
                <span className="inline-block text-[10px] font-bold uppercase tracking-wider text-[#145C45] bg-[#C8EF87]/70 px-2.5 py-0.5 rounded-full">
                  With CampusCycle
                </span>
                <p className="font-display font-bold text-sm text-[#145C45]">Share → Reuse → Pass Forward</p>
                <p className="text-xs text-[#3C584D] leading-relaxed">
                  Lower costs, verified peers, walkable handovers, and items living multiple semesters.
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 relative">
            <div className="cc-card rounded-[32px] p-4 sm:p-5">
              <div className="relative rounded-[24px] overflow-hidden aspect-[4/3]">
                <img
                  src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=1000&h=750&fit=crop"
                  alt="Students collaborating on campus"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="grid grid-cols-3 gap-3 mt-4 text-center">
                {[
                  { icon: BookOpen, label: 'Notes & Books' },
                  { icon: RefreshCw, label: '6 Exchange Modes' },
                  { icon: HeartHandshake, label: 'Peer Handovers' },
                ].map((item) => (
                  <div key={item.label} className="rounded-2xl bg-[#F8FAF7] border border-[#E6ECE7] py-3 px-2">
                    <item.icon className="w-4 h-4 text-[#145C45] mx-auto mb-1" />
                    <p className="text-[11px] font-semibold text-[#17221D]">{item.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: OUR MISSION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24">
        <div className="relative rounded-[36px] cc-gloss-forest text-white overflow-hidden px-7 py-16 sm:px-14 sm:py-20">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 w-96 h-96 rounded-full bg-[#C8EF87]/20 blur-[100px]"
          />
          <div className="relative max-w-3xl space-y-6">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/15 px-3.5 py-1 text-xs font-semibold text-[#C8EF87]">
              <Compass className="w-3.5 h-3.5" />
              Our Mission
            </span>
            <h2 className="font-display font-extrabold text-3xl sm:text-5xl leading-[1.1] tracking-tight">
              “Make every campus a place where resources never go to waste.”
            </h2>
            <p className="text-base sm:text-lg text-white/80 leading-relaxed">
              We make sharing effortless by giving students one calm, beautifully crafted destination
              to list unused essentials, discover affordable alternatives, verify identity, and coordinate
              handovers without leaving campus.
            </p>
            <div className="flex flex-wrap gap-2.5 pt-2">
              {['Student-Only Access', 'Zero Shipping Needed', 'Built for Semesters', 'Transparent Trust'].map((pill) => (
                <span
                  key={pill}
                  className="rounded-full bg-white/10 border border-white/15 px-4 py-1.5 text-xs font-semibold text-white/95"
                >
                  {pill}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4: OUR VISION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24">
        <div className="max-w-2xl mb-12">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#20A477] mb-2">Our Vision</p>
          <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-[#17221D]">
            A More Connected, Resourceful Campus.
          </h2>
          <p className="text-[#4B5A53] mt-3 leading-relaxed">
            Our long-term goal extends beyond individual listings: turning sustainable circulation into
            a natural part of student life.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {VISION_HORIZONS.map((h, i) => (
            <motion.div
              key={h.phase}
              variants={fadeUp}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, margin: '-50px' }}
              custom={i}
              className="cc-card cc-card-hover rounded-3xl p-7 flex flex-col justify-between gap-6"
            >
              <div>
                <span className="inline-block rounded-full bg-[#C8EF87]/55 text-[#145C45] text-[11px] font-bold uppercase tracking-wider px-3 py-1">
                  {h.phase}
                </span>
                <h3 className="font-display font-bold text-xl text-[#17221D] mt-5 mb-2.5">{h.title}</h3>
                <p className="text-sm text-[#4B5A53] leading-relaxed">{h.desc}</p>
              </div>
              <div className="h-1 w-16 rounded-full bg-gradient-to-r from-[#145C45] to-[#C8EF87]" />
            </motion.div>
          ))}
        </div>
      </section>

      {/* SECTION 5: CORE VALUES BENTO */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#20A477] mb-2">Core Values</p>
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-[#17221D]">
              What guides every decision
            </h2>
          </div>
          <Link to="/community-guidelines" className="text-sm font-semibold text-[#145C45] inline-flex items-center gap-1 hover:underline">
            Read Community Guidelines <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
          {CORE_VALUES.map((val, i) => (
            <motion.div
              key={val.title}
              variants={fadeUp}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, margin: '-40px' }}
              custom={i % 3}
              className={`${val.span} rounded-3xl border p-7 flex flex-col sm:flex-row sm:items-start gap-5 transition-transform duration-200 hover:-translate-y-1 shadow-[0_6px_22px_-12px_rgba(20,92,69,0.1)] ${val.tone}`}
            >
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${val.accent}`}>
                <val.icon className="w-5 h-5" />
              </div>
              <div className="space-y-1.5">
                <h3 className={`font-display font-bold text-xl ${val.dark ? 'text-white' : 'text-[#17221D]'}`}>
                  {val.title}
                </h3>
                <p className={`text-sm leading-relaxed ${val.dark ? 'text-white/80 max-w-3xl' : 'text-[#4B5A53]'}`}>
                  {val.desc}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* SECTION 6: REAL BACKEND IMPACT */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24">
        <div className="cc-card rounded-[32px] p-7 sm:p-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-[#E6ECE7]">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#20A477] mb-2">Our Impact</p>
              <h2 className="font-display font-extrabold text-3xl text-[#17221D]">
                Live database snapshot
              </h2>
            </div>
            <span className="text-xs font-medium text-[#78847D] bg-[#F8FAF7] border border-[#E6ECE7] px-3 py-1.5 rounded-full self-start md:self-auto">
              Real backend counts • Demo seed records
            </span>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 pt-8">
            {[
              { label: 'Resources shared', value: stats?.activeListings ?? 0 },
              { label: 'Students connected', value: stats?.studentsJoined ?? 0 },
              { label: 'Exchanges completed', value: stats?.itemsExchanged ?? 0 },
              { label: 'Resources reused', value: stats?.itemsReused ?? 0 },
            ].map((item) => (
              <div key={item.label}>
                <p className="font-display font-extrabold text-4xl sm:text-5xl text-[#145C45] tabular-nums">
                  <AnimatedCounter value={item.value} />
                </p>
                <p className="text-sm font-medium text-[#54635C] mt-2">{item.label}</p>
              </div>
            ))}
          </div>
          <p className="text-xs text-[#78847D] mt-8 pt-4 border-t border-[#F1F5F2]">
            Values above come directly from <code>GET /api/listings/meta/stats</code>. No inflated or fabricated real-world claims are displayed.
          </p>
        </div>
      </section>

      {/* SECTION 7: CLOSING CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <div className="relative rounded-[36px] bg-white border border-[#E6ECE7] shadow-[0_24px_60px_-24px_rgba(20,92,69,0.16)] px-7 py-16 sm:px-14 text-center overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 left-1/2 -translate-x-1/2 w-[480px] h-[220px] rounded-full bg-[#C8EF87]/35 blur-[80px]"
          />
          <div className="relative max-w-2xl mx-auto space-y-5">
            <h2 className="font-display font-extrabold text-3xl sm:text-5xl text-[#17221D] tracking-tight">
              The Next Great Exchange Starts With You.
            </h2>
            <p className="text-base text-[#4B5A53]">
              Browse active student listings today or pass on an essential you no longer need.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-3">
              <Link to="/explore" className="cc-btn-primary text-sm px-7 py-3.5">
                Explore Marketplace
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link to="/register" className="cc-btn-secondary text-sm px-7 py-3.5">
                Join CampusCycle
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
