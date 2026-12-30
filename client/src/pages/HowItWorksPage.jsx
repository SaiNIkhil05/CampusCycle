import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeftRight,
  ArrowRight,
  BadgeCheck,
  CalendarClock,
  CheckCircle2,
  ChevronDown,
  Gift,
  HandHeart,
  HelpCircle,
  MessageSquare,
  Package,
  RefreshCw,
  Search,
  ShieldCheck,
  ShoppingBag,
  Star,
  Tag,
} from 'lucide-react';

const EXCHANGE_MODES = [
  {
    id: 'sell',
    label: 'Sell',
    badge: 'For Sale',
    icon: Tag,
    tint: 'bg-[#145C45]/10 text-[#145C45] border-[#145C45]/20',
    headline: 'Turn last semester’s essentials into campus cash.',
    summary: 'List items you no longer need at fair student prices, chat directly with interested buyers, and hand off right on campus.',
    examples: ['TI-84 graphing calculator', 'CLRS Algorithms hardcover', 'Hybrid campus bicycle', 'Mini kettle'],
    pricing: 'You set a fixed price — accept or negotiate offers directly via Requests or Chat.',
    trustTip: 'Check the buyer’s Verified Student badge and meet in a populated campus landmark.',
    steps: ['Post photos & condition', 'Receive offers in Dashboard', 'Meet & confirm handover'],
  },
  {
    id: 'buy',
    label: 'Buy',
    badge: 'Wanted',
    icon: ShoppingBag,
    tint: 'bg-amber-50 text-amber-800 border-amber-200',
    headline: 'Post what you need and let students come to you.',
    summary: 'Can’t find a specific textbook edition or drafting board? Create a Wanted listing with your budget and campus pickup spot.',
    examples: ['A2 drafting board', 'Specific lab manual', '16-inch laptop sleeve', 'Badminton racket'],
    pricing: 'Share your target budget so classmates with idle gear can reach out immediately.',
    trustTip: 'Ask for recent photos in Messages before agreeing to meet.',
    steps: ['Post your Wanted item', 'Compare offers from peers', 'Inspect & confirm handover'],
  },
  {
    id: 'rent',
    label: 'Rent',
    badge: 'For Rent',
    icon: CalendarClock,
    tint: 'bg-sky-50 text-sky-800 border-sky-200',
    headline: 'Use what you need for a week or semester—pay far less.',
    summary: 'Ideal for short-term gear like headphones during finals, cameras for club events, or reference textbooks for a single course.',
    examples: ['Noise-canceling headphones', 'Organic Chemistry textbook', 'Scientific calculator', 'Tripod'],
    pricing: 'Set a clear rate per week or semester, plus an optional refundable deposit.',
    trustTip: 'Agree on exact return date and condition inside Messages so everything is documented.',
    steps: ['Pick duration & rate', 'Approve rental request', 'Return on agreed date'],
  },
  {
    id: 'borrow',
    label: 'Borrow',
    badge: 'Borrowing',
    icon: HandHeart,
    tint: 'bg-violet-50 text-violet-800 border-violet-200',
    headline: 'Need something just for the weekend? Just ask.',
    summary: 'Post a borrowing request for events, labs, or studio sprints so generous students can lend gear instead of everyone buying duplicates.',
    examples: ['DSLR camera for fest', 'Extension cord', 'Suit jacket for interviews', 'Torque wrench'],
    pricing: 'Always free to request — treat borrowed items better than your own.',
    trustTip: 'State the exact return window in your request to boost acceptance chances.',
    steps: ['Explain event & dates', 'Connect with a lender', 'Return clean & on time'],
  },
  {
    id: 'lend',
    label: 'Lend',
    badge: 'Free Lend',
    icon: ArrowLeftRight,
    tint: 'bg-[#E8F6F0] text-[#0F6E4E] border-[#20A477]/25',
    headline: 'Share idle gear with your batchmates without selling it.',
    summary: 'Keep ownership of your Arduino kit, badminton rackets, or power tools while helping fellow students finish projects and stay active.',
    examples: ['Arduino Uno lab kit', 'Badminton racket pair', 'Soldering iron', 'Camping tent'],
    pricing: 'Free to borrow, with optional refundable deposit for high-value electronics.',
    trustTip: 'Lend to verified students and confirm both pickup and return via your dashboard.',
    steps: ['Set max lending window', 'Review borrower profile', 'Collect back after use'],
  },
  {
    id: 'donate',
    label: 'Donate',
    badge: 'Free',
    icon: Gift,
    tint: 'bg-[#C8EF87]/55 text-[#145C45] border-[#9FD14D]/55',
    headline: 'Give good essentials a free second life before move-out.',
    summary: 'Pass along clean lab coats, printed exam notes, desk lamps, and organizers to incoming students who will put them right to work.',
    examples: ['Architect LED desk lamp', 'Lab coat & safety goggles', 'Exam prep bundles', 'Hangers & bins'],
    pricing: 'Completely free — zero cost, maximum campus goodwill and zero waste.',
    trustTip: 'Pick a quick lobby or plaza pickup time so handoffs stay fast and easy.',
    steps: ['List under Donate', 'Pick a grateful student', 'Hand off & inspire reuse'],
  },
];

const WALKTHROUGH_TABS = [
  { id: 'list', step: '01', label: 'Post in 60s', icon: Package },
  { id: 'chat', step: '02', label: 'Chat Live', icon: MessageSquare },
  { id: 'handover', step: '03', label: 'Dual Handover', icon: RefreshCw },
  { id: 'review', step: '04', label: 'Verified Review', icon: Star },
];

const FAQS = [
  {
    q: 'How does student verification work?',
    a: 'Every new account starts as Unverified—badges are never granted automatically. Submit an institutional email (.edu / .ac.*) inside Profile Settings, and our admin team reviews and updates your status to Verified.',
  },
  {
    q: 'Does CampusCycle handle online payments?',
    a: 'No. CampusCycle connects verified students directly so you inspect items in person and settle agreed prices or refundable deposits directly during campus handover.',
  },
  {
    q: 'Why can’t I leave a review right away?',
    a: 'Reviews are strictly locked to completed exchanges confirmed by both participants. That guarantees every rating comes from a real, verified campus handover.',
  },
  {
    q: 'What if a listing looks suspicious or inaccurate?',
    a: 'Click "Report this listing" on any product page. Reports go straight into the role-protected Admin Console moderation queue for review and action.',
  },
  {
    q: 'Can I edit or pause a listing after posting?',
    a: 'Yes. Open Dashboard → My Listings anytime to edit title, description, price, category, or pickup spot, toggle availability, or delete the listing.',
  },
];

export default function HowItWorksPage() {
  const [selectedMode, setSelectedMode] = useState(EXCHANGE_MODES[0]);
  const [walkTab, setWalkTab] = useState('list');
  const [providerDone, setProviderDone] = useState(false);
  const [receiverDone, setReceiverDone] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);

  const demoComplete = providerDone && receiverDone;

  return (
    <div className="overflow-hidden">
      {/* SECTION 1: HERO WITH INTERACTIVE FLOW DIAGRAM */}
      <section className="relative cc-grid-bg pt-12 pb-20 lg:pt-20 lg:pb-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-[8%] w-[520px] h-[520px] rounded-full bg-[#C8EF87]/26 blur-[125px]"
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center space-y-5">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/85 backdrop-blur-md border border-[#DCE5DE] px-3.5 py-1.5 text-xs font-semibold text-[#145C45] shadow-xs">
              <RefreshCw className="w-3.5 h-3.5 text-[#20A477]" />
              Interactive Product Walkthrough
            </span>
            <h1 className="font-display font-extrabold text-[38px] sm:text-5xl lg:text-[58px] text-[#17221D] leading-[1.05] tracking-[-0.036em]">
              Six Ways to Exchange.{' '}
              <span className="text-[#145C45]">One Campus Community.</span>
            </h1>
            <p className="text-base sm:text-lg text-[#4B5A53] leading-relaxed max-w-2xl mx-auto">
              Whether you need something for a semester or want to give an unused item a new home,
              CampusCycle makes it simple.
            </p>
          </div>

          {/* Interactive Resource Flow Stage */}
          <div className="mt-12 max-w-4xl mx-auto cc-card rounded-[32px] p-6 sm:p-9">
            <div className="flex flex-wrap items-center justify-center gap-2 mb-8">
              {EXCHANGE_MODES.map((m) => (
                <button
                  key={m.id}
                  onClick={() => setSelectedMode(m)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold border transition-all ${
                    selectedMode.id === m.id
                      ? 'bg-[#145C45] text-white border-[#145C45] shadow-sm'
                      : 'bg-white text-[#54635C] border-[#DCE5DE] hover:border-[#145C45]'
                  }`}
                >
                  <m.icon className="w-3.5 h-3.5" />
                  {m.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
              <div className="rounded-2xl bg-[#F8FAF7] border border-[#E6ECE7] p-5 text-center space-y-2">
                <img
                  src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&h=120&fit=crop&crop=faces"
                  alt="Student A"
                  className="w-12 h-12 rounded-full object-cover mx-auto ring-2 ring-white shadow-sm"
                />
                <p className="font-display font-bold text-sm text-[#17221D]">Student A</p>
                <p className="text-[11px] text-[#78847D]">
                  {selectedMode.id === 'buy' || selectedMode.id === 'borrow' ? 'Needs an item' : 'Shares an item'}
                </p>
              </div>

              <div className="relative flex flex-col items-center justify-center py-4">
                <div className="w-full h-px bg-gradient-to-r from-[#DCE5DE] via-[#20A477] to-[#DCE5DE]" />
                <AnimatePresence mode="wait">
                  <motion.div
                    key={selectedMode.id}
                    initial={{ scale: 0.85, opacity: 0, y: 6 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    exit={{ scale: 0.85, opacity: 0, y: -6 }}
                    transition={{ duration: 0.2 }}
                    className={`absolute flex flex-col items-center gap-1 rounded-2xl border px-4 py-2.5 bg-white shadow-[0_14px_30px_-10px_rgba(20,92,69,0.22)] ${selectedMode.tint}`}
                  >
                    <selectedMode.icon className="w-5 h-5" />
                    <span className="text-[11px] font-bold uppercase tracking-wider">{selectedMode.badge}</span>
                  </motion.div>
                </AnimatePresence>
              </div>

              <div className="rounded-2xl bg-[#F8FAF7] border border-[#E6ECE7] p-5 text-center space-y-2">
                <img
                  src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=120&h=120&fit=crop&crop=faces"
                  alt="Student B"
                  className="w-12 h-12 rounded-full object-cover mx-auto ring-2 ring-white shadow-sm"
                />
                <p className="font-display font-bold text-sm text-[#17221D]">Student B</p>
                <p className="text-[11px] text-[#78847D]">
                  {selectedMode.id === 'buy' || selectedMode.id === 'borrow' ? 'Matches & responds' : 'Picks up on campus'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: SIX EXCHANGE TYPES DEEP DIVE */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="max-w-2xl mb-10">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#20A477] mb-2">Six Exchange Modes</p>
          <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-[#17221D]">
            Choose the right way to share
          </h2>
          <p className="text-[#4B5A53] mt-2">
            Select any exchange mode to explore real campus examples, rules, and trust tips.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Selector Rail */}
          <div className="lg:col-span-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-1 gap-2.5">
            {EXCHANGE_MODES.map((m) => {
              const active = selectedMode.id === m.id;
              return (
                <button
                  key={m.id}
                  onClick={() => setSelectedMode(m)}
                  className={`flex items-center gap-3 rounded-2xl p-4 border text-left transition-all ${
                    active
                      ? 'bg-[#145C45] text-white border-[#145C45] shadow-[0_14px_28px_-12px_rgba(20,92,69,0.5)]'
                      : 'cc-surface hover:border-[#145C45]/35 text-[#17221D]'
                  }`}
                >
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                      active ? 'bg-[#C8EF87] text-[#145C45]' : 'bg-[#F2F6F3] text-[#145C45]'
                    }`}
                  >
                    <m.icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-display font-bold text-sm">{m.label}</p>
                    <p className={`text-[11px] truncate ${active ? 'text-white/75' : 'text-[#78847D]'}`}>
                      {m.badge}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active Mode Detail Showcase */}
          <div className="lg:col-span-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={selectedMode.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.24 }}
                className="cc-card rounded-[32px] p-7 sm:p-10 space-y-7"
              >
                <div className="space-y-3">
                  <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${selectedMode.tint}`}>
                    <selectedMode.icon className="w-3.5 h-3.5" />
                    {selectedMode.badge}
                  </span>
                  <h3 className="font-display font-extrabold text-2xl sm:text-3xl text-[#17221D]">
                    {selectedMode.headline}
                  </h3>
                  <p className="text-sm sm:text-base text-[#4B5A53] leading-relaxed">
                    {selectedMode.summary}
                  </p>
                </div>

                {/* 3 mini steps */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {selectedMode.steps.map((st, idx) => (
                    <div key={st} className="rounded-2xl bg-[#F8FAF7] border border-[#E6ECE7] p-4">
                      <span className="text-[10px] font-bold text-[#20A477] tabular-nums">STEP 0{idx + 1}</span>
                      <p className="font-display font-bold text-sm text-[#17221D] mt-1">{st}</p>
                    </div>
                  ))}
                </div>

                {/* Examples & Trust */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#E6ECE7]">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#78847D] mb-2.5">Typical Campus Items</p>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedMode.examples.map((ex) => (
                        <span key={ex} className="rounded-full bg-white border border-[#E6ECE7] px-3 py-1 text-xs font-medium text-[#17221D]">
                          {ex}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <p className="text-xs font-bold uppercase tracking-wider text-[#78847D]">Pricing & Safety</p>
                    <p className="text-xs text-[#4B5A53] leading-relaxed">{selectedMode.pricing}</p>
                    <p className="text-xs text-[#145C45] font-medium flex items-start gap-1.5 pt-1">
                      <ShieldCheck className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#20A477]" />
                      {selectedMode.trustTip}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3 pt-2">
                  <Link
                    to={`/explore?exchangeType=${selectedMode.id}`}
                    className="cc-btn-primary text-sm px-6 py-3"
                  >
                    Browse {selectedMode.badge} Listings
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link to="/create-listing" className="cc-btn-secondary text-sm px-6 py-3">
                    Create a {selectedMode.label} Listing
                  </Link>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* SECTION 3: INTERACTIVE WALKTHROUGH SIMULATOR */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="cc-gloss-forest rounded-[36px] text-white p-7 sm:p-12 overflow-hidden relative">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -right-24 w-96 h-96 rounded-full bg-[#C8EF87]/18 blur-[95px]"
          />
          <div className="relative space-y-8">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#C8EF87] mb-2">Interactive Simulator</p>
              <h2 className="font-display font-extrabold text-3xl sm:text-4xl">
                Walk through a real campus exchange
              </h2>
            </div>

            {/* Tabs */}
            <div className="flex flex-wrap gap-2">
              {WALKTHROUGH_TABS.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setWalkTab(t.id)}
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-all ${
                    walkTab === t.id
                      ? 'bg-[#C8EF87] text-[#145C45]'
                      : 'bg-white/10 text-white/85 hover:bg-white/18'
                  }`}
                >
                  <t.icon className="w-3.5 h-3.5" />
                  {t.step}. {t.label}
                </button>
              ))}
            </div>

            {/* Interactive Preview Window */}
            <div className="rounded-3xl bg-white text-[#17221D] p-6 sm:p-8 shadow-2xl min-h-[240px] flex flex-col justify-center">
              <AnimatePresence mode="wait">
                {walkTab === 'list' && (
                  <motion.div key="list" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                    <div className="space-y-3">
                      <span className="text-xs font-bold text-[#20A477] uppercase">4-Step Listing Wizard</span>
                      <h3 className="font-display font-bold text-2xl">Drag, drop, set mode, publish.</h3>
                      <p className="text-sm text-[#4B5A53] leading-relaxed">
                        Choose from 8 categories, upload up to 6 photos with reordering, specify your walkable pickup spot, and preview live before publishing.
                      </p>
                    </div>
                    <div className="rounded-2xl bg-[#F8FAF7] border border-[#E6ECE7] p-4 space-y-2">
                      <div className="flex gap-1.5">
                        {['1. Info', '2. Mode', '3. Photos', '4. Publish'].map((s, i) => (
                          <div key={s} className={`flex-1 text-center text-[10px] font-bold py-1.5 rounded-lg ${i < 3 ? 'bg-[#145C45] text-white' : 'bg-[#C8EF87] text-[#145C45]'}`}>
                            {s}
                          </div>
                        ))}
                      </div>
                      <p className="text-xs font-semibold pt-2">TI-84 Plus CE Graphing Calculator</p>
                      <p className="text-[11px] text-[#78847D]">Like New • Sell ($58) • Central Library Entrance</p>
                    </div>
                  </motion.div>
                )}

                {walkTab === 'chat' && (
                  <motion.div key="chat" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                    <div className="space-y-3">
                      <span className="text-xs font-bold text-[#20A477] uppercase">Real-Time Socket.IO Chat</span>
                      <h3 className="font-display font-bold text-2xl">No phone numbers needed.</h3>
                      <p className="text-sm text-[#4B5A53] leading-relaxed">
                        Every thread keeps the listing pinned at the top, shows live presence and typing indicators, and supports instant photo attachments.
                      </p>
                    </div>
                    <div className="rounded-2xl bg-[#F8FAF7] border border-[#E6ECE7] p-4 space-y-2.5 text-xs">
                      <div className="bg-white border border-[#E6ECE7] rounded-2xl rounded-bl-sm px-3.5 py-2 max-w-[85%]">
                        Hi! Is the calculator still available for pickup today?
                      </div>
                      <div className="bg-[#145C45] text-white rounded-2xl rounded-br-sm px-3.5 py-2 max-w-[85%] ml-auto">
                        Yes! Meet outside Central Library at 3:30 PM?
                      </div>
                    </div>
                  </motion.div>
                )}

                {walkTab === 'handover' && (
                  <motion.div key="handover" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <span className="text-xs font-bold text-[#20A477] uppercase">Try It Live</span>
                        <h3 className="font-display font-bold text-2xl">Dual-Party Handover Confirmation</h3>
                      </div>
                      <span className={`text-xs font-bold uppercase px-3 py-1 rounded-full self-start ${demoComplete ? 'bg-[#C8EF87] text-[#145C45]' : 'bg-amber-50 text-amber-800'}`}>
                        {demoComplete ? 'Exchange Completed ✓' : 'Scheduled'}
                      </span>
                    </div>
                    <p className="text-sm text-[#4B5A53]">
                      Click both buttons below to simulate how both students confirm a handover inside their dashboard:
                    </p>
                    <div className="flex flex-wrap gap-3">
                      <button
                        type="button"
                        onClick={() => setProviderDone((v) => !v)}
                        className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold border transition-all ${
                          providerDone ? 'bg-[#145C45] text-white border-[#145C45]' : 'bg-white text-[#17221D] border-[#DCE5DE] hover:border-[#145C45]'
                        }`}
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        {providerDone ? 'Provider Confirmed' : 'Confirm as Provider'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setReceiverDone((v) => !v)}
                        className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold border transition-all ${
                          receiverDone ? 'bg-[#145C45] text-white border-[#145C45]' : 'bg-white text-[#17221D] border-[#DCE5DE] hover:border-[#145C45]'
                        }`}
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        {receiverDone ? 'Receiver Confirmed' : 'Confirm as Receiver'}
                      </button>
                    </div>
                  </motion.div>
                )}

                {walkTab === 'review' && (
                  <motion.div key="review" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                    <div className="space-y-3">
                      <span className="text-xs font-bold text-[#20A477] uppercase">Tamper-Resistant Trust</span>
                      <h3 className="font-display font-bold text-2xl">Reviews unlock only after completion.</h3>
                      <p className="text-sm text-[#4B5A53] leading-relaxed">
                        Our backend enforces a unique database constraint per completed exchange and reviewer—preventing fake drive-by ratings.
                      </p>
                    </div>
                    <div className="rounded-2xl bg-[#F8FAF7] border border-[#E6ECE7] p-5 space-y-2">
                      <div className="flex items-center gap-1 text-amber-400">
                        {Array.from({ length: 5 }).map((_, i) => <Star key={i} className="w-4 h-4 fill-current" />)}
                      </div>
                      <p className="text-xs text-[#17221D] font-medium">
                        “Super punctual and item was exactly as described. Smooth handover at the library!”
                      </p>
                      <p className="text-[11px] text-[#78847D] inline-flex items-center gap-1">
                        <BadgeCheck className="w-3.5 h-3.5 text-[#20A477]" /> Verified exchange review (sample)
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4: TRUST & SAFETY */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            { icon: BadgeCheck, title: 'Institutional Verification', desc: 'Students submit .edu / .ac.* emails for explicit admin review—never auto-verified.' },
            { icon: Search, title: 'Clear Listing Standards', desc: 'Condition labels, real photos, and pickup locations make expectations crystal clear.' },
            { icon: ShieldCheck, title: 'Moderation & Reporting', desc: 'One-click listing and user reports flow directly into the RBAC-protected Admin Console.' },
          ].map((item) => (
            <div key={item.title} className="cc-card rounded-3xl p-6 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-[#E8F6F0] text-[#145C45] flex items-center justify-center">
                <item.icon className="w-5 h-5" />
              </div>
              <h3 className="font-display font-bold text-lg text-[#17221D]">{item.title}</h3>
              <p className="text-sm text-[#4B5A53] leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 5: FAQ */}
      <section className="max-w-3xl mx-auto px-4 sm:px-6 py-16">
        <div className="text-center mb-10">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#20A477] mb-2">Common Questions</p>
          <h2 className="font-display font-extrabold text-3xl text-[#17221D]">Everything you need to know</h2>
        </div>

        <div className="space-y-3">
          {FAQS.map((faq, idx) => {
            const open = openFaq === idx;
            return (
              <div key={faq.q} className="cc-card rounded-2xl overflow-hidden">
                <button
                  onClick={() => setOpenFaq(open ? -1 : idx)}
                  className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left"
                >
                  <span className="font-display font-bold text-sm sm:text-[15px] text-[#17221D] inline-flex items-center gap-2.5">
                    <HelpCircle className="w-4 h-4 text-[#20A477] shrink-0" />
                    {faq.q}
                  </span>
                  <ChevronDown className={`w-4 h-4 text-[#78847D] shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
                </button>
                <AnimatePresence initial={false}>
                  {open && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <p className="px-5 pb-5 text-sm text-[#4B5A53] leading-relaxed">{faq.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </section>

      {/* SECTION 6: CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 pt-6">
        <div className="cc-card rounded-[32px] p-10 text-center space-y-5">
          <h2 className="font-display font-extrabold text-3xl text-[#17221D]">Ready for your first exchange?</h2>
          <div className="flex flex-wrap justify-center gap-3">
            <Link to="/explore" className="cc-btn-primary text-sm px-7 py-3.5">
              Start Exploring <ArrowRight className="w-4 h-4" />
            </Link>
            <Link to="/create-listing" className="cc-btn-secondary text-sm px-7 py-3.5">
              Post Your First Listing
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
