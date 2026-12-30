import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import User from '../models/User.js';
import Category from '../models/Category.js';
import Listing from '../models/Listing.js';
import Conversation from '../models/Conversation.js';
import Message from '../models/Message.js';
import Request from '../models/Request.js';
import Exchange from '../models/Exchange.js';
import Review from '../models/Review.js';
import Wishlist from '../models/Wishlist.js';
import Report from '../models/Report.js';
import Notification from '../models/Notification.js';

const CATEGORY_SEED = [
  { name: 'Books & Notes', slug: 'books-notes', icon: 'BookOpen', description: 'Textbooks, exam prep guides, handwritten notes and journals.', order: 1 },
  { name: 'Electronics', slug: 'electronics', icon: 'Laptop', description: 'Calculators, tablets, headphones, monitors and study tech.', order: 2 },
  { name: 'Stationery', slug: 'stationery', icon: 'PenTool', description: 'Drafting kits, markers, planners and desk organizers.', order: 3 },
  { name: 'Lab Equipment', slug: 'lab-equipment', icon: 'FlaskConical', description: 'Lab coats, goggles, Arduino kits and precision tools.', order: 4 },
  { name: 'Bicycles & Transport', slug: 'bicycles-transport', icon: 'Bike', description: 'Campus cruisers, helmets, locks and electric scooters.', order: 5 },
  { name: 'Hostel Essentials', slug: 'hostel-essentials', icon: 'Home', description: 'Desk lamps, kettles, mini-fridges, fans and bedding.', order: 6 },
  { name: 'Clothing & Accessories', slug: 'clothing-accessories', icon: 'Shirt', description: 'Backpacks, jackets, formal wear and campus hoodies.', order: 7 },
  { name: 'Sports & Fitness', slug: 'sports-fitness', icon: 'Dumbbell', description: 'Badminton rackets, yoga mats, footballs and gym gear.', order: 8 },
];

async function seed() {
  await connectDB();

  console.log('[Seed] Clearing existing collections...');
  await Promise.all([
    User.deleteMany({}),
    Category.deleteMany({}),
    Listing.deleteMany({}),
    Conversation.deleteMany({}),
    Message.deleteMany({}),
    Request.deleteMany({}),
    Exchange.deleteMany({}),
    Review.deleteMany({}),
    Wishlist.deleteMany({}),
    Report.deleteMany({}),
    Notification.deleteMany({}),
  ]);

  await Category.insertMany(CATEGORY_SEED);

  const users = await User.create([
    {
      fullName: 'Aarav Mehta',
      email: 'aarav.mehta@campus.edu',
      password: 'Password123!',
      college: 'Greenfield Institute of Technology',
      studentId: 'GIT2023CS041',
      department: 'Computer Science',
      yearOfStudy: '3rd Year',
      role: 'student',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=240&h=240&fit=crop&crop=faces',
      bio: 'CS junior passing on textbooks, hardware kits, and dorm essentials before semester abroad.',
      campusLocation: 'North Quad, Hostel B',
      verificationStatus: 'verified',
      verificationEmail: 'aarav.mehta@campus.edu',
      verifiedAt: new Date(Date.now() - 40 * 86400000),
      ratingAvg: 4.9,
      ratingCount: 8,
      completedExchanges: 6,
    },
    {
      fullName: 'Ananya Nair',
      email: 'ananya.nair@campus.edu',
      password: 'Password123!',
      college: 'Greenfield Institute of Technology',
      studentId: 'GIT2022EC018',
      department: 'Electronics & Communication',
      yearOfStudy: '4th Year',
      role: 'student',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=240&h=240&fit=crop&crop=faces',
      bio: 'Final-year ECE student sharing lab gear, drafting tools, and reference books.',
      campusLocation: 'Central Library Plaza',
      verificationStatus: 'verified',
      verificationEmail: 'ananya.nair@campus.edu',
      verifiedAt: new Date(Date.now() - 60 * 86400000),
      ratingAvg: 4.8,
      ratingCount: 5,
      completedExchanges: 4,
    },
    {
      fullName: 'Rohan Kapoor',
      email: 'rohan.kapoor@campus.edu',
      password: 'Password123!',
      college: 'Greenfield Institute of Technology',
      studentId: 'GIT2024ME072',
      department: 'Mechanical Engineering',
      yearOfStudy: '2nd Year',
      role: 'student',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=240&h=240&fit=crop&crop=faces',
      bio: 'Cycling enthusiast and hostel minimalist. Happy to lend tools and sports gear.',
      campusLocation: 'South Commons, Block C',
      verificationStatus: 'verified',
      verificationEmail: 'rohan.kapoor@campus.edu',
      verifiedAt: new Date(Date.now() - 25 * 86400000),
      ratingAvg: 4.7,
      ratingCount: 3,
      completedExchanges: 3,
    },
    {
      fullName: 'Maya Lin',
      email: 'maya.lin@campus.edu',
      password: 'Password123!',
      college: 'Greenfield Institute of Technology',
      studentId: 'GIT2025AR011',
      department: 'Architecture & Design',
      yearOfStudy: '1st Year',
      role: 'student',
      avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=240&h=240&fit=crop&crop=faces',
      bio: 'Freshman looking for affordable studio supplies, drafting boards, and a campus bike.',
      campusLocation: 'Design Studio Annex',
      verificationStatus: 'pending',
      verificationEmail: 'maya.lin@campus.edu',
      verificationRequestedAt: new Date(Date.now() - 2 * 86400000),
      ratingAvg: 0,
      ratingCount: 0,
      completedExchanges: 0,
    },
    {
      fullName: 'Kabir Verma',
      email: 'kabir.verma@campus.edu',
      password: 'Password123!',
      college: 'Greenfield Institute of Technology',
      studentId: 'GIT2023PH009',
      department: 'Physics',
      yearOfStudy: '3rd Year',
      role: 'student',
      avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=240&h=240&fit=crop&crop=faces',
      bio: 'Love keeping lab equipment and physics texts circulating between batches.',
      campusLocation: 'Science Block Atrium',
      verificationStatus: 'unverified',
      ratingAvg: 4.6,
      ratingCount: 2,
      completedExchanges: 1,
    },
    {
      fullName: 'CampusCycle Admin',
      email: 'admin@campuscycle.edu',
      password: 'AdminPassword123!',
      college: 'Greenfield Institute of Technology',
      studentId: 'ADMIN-001',
      department: 'Campus Operations',
      yearOfStudy: 'Graduate',
      role: 'admin',
      avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=240&h=240&fit=crop&crop=faces',
      bio: 'Platform moderation and student verification team.',
      campusLocation: 'Student Union, Room 204',
      verificationStatus: 'verified',
      verifiedAt: new Date(),
      ratingAvg: 5,
      ratingCount: 0,
      completedExchanges: 0,
    },
  ]);

  const [aarav, ananya, rohan, maya, kabir] = users;

  const listings = await Listing.insertMany([
    {
      title: 'TI-84 Plus CE Graphing Calculator',
      description: 'Lightly used for two semesters of Calculus and Linear Algebra. Comes with original USB charging cable, protective slide cover, and crisp color display. No scratches on the screen.',
      category: 'Electronics',
      condition: 'like-new',
      exchangeType: 'sell',
      price: 58,
      images: [
        'https://images.unsplash.com/photo-1587145820266-a5951ee6f620?w=900&h=675&fit=crop',
        'https://images.unsplash.com/photo-1611532736597-de2d4265fba3?w=900&h=675&fit=crop',
      ],
      campus: 'Greenfield Main Campus',
      pickupLocation: 'Central Library Entrance',
      seller: aarav._id,
      keywords: ['calculator', 'ti-84', 'math', 'calculus', 'engineering'],
      views: 142,
      isFeatured: true,
    },
    {
      title: 'Trek FX 2 Disc Hybrid Campus Bicycle',
      description: 'Matte forest green hybrid bike with Shimano 18-speed drivetrain, front basket mount, and Kryptonite U-lock included. Just tuned up before winter break — ideal for daily rides between hostels and lecture halls.',
      category: 'Bicycles & Transport',
      condition: 'good',
      exchangeType: 'sell',
      price: 165,
      images: [
        'https://images.unsplash.com/photo-1485965120184-e220f721d03e?w=900&h=675&fit=crop',
        'https://images.unsplash.com/photo-1532298229144-0ec0c57515c7?w=900&h=675&fit=crop',
      ],
      campus: 'Greenfield Main Campus',
      pickupLocation: 'South Commons Bike Rack',
      seller: rohan._id,
      keywords: ['bike', 'bicycle', 'trek', 'commute', 'lock'],
      views: 289,
      isFeatured: true,
    },
    {
      title: 'Organic Chemistry 8th Ed. + Annotated Notes',
      description: 'Complete hardcover textbook by Paula Bruice with zero torn pages. Includes my color-coded reaction mechanism summary sheets for Midterm 1, Midterm 2, and Finals.',
      category: 'Books & Notes',
      condition: 'good',
      exchangeType: 'rent',
      price: 14,
      rentalDuration: 'Per semester',
      deposit: 20,
      images: [
        'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=900&h=675&fit=crop',
        'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=900&h=675&fit=crop',
      ],
      campus: 'Greenfield Main Campus',
      pickupLocation: 'Science Block Coffee Cart',
      seller: ananya._id,
      keywords: ['chemistry', 'textbook', 'notes', 'organic', 'premed'],
      views: 94,
      isFeatured: true,
    },
    {
      title: 'Sony WH-1000XM4 Noise-Canceling Headphones',
      description: 'Perfect for deep focus sessions in the library. Clean earpads, carrying case, audio cable, and airline adapter included. Only renting while I travel for my research conference.',
      category: 'Electronics',
      condition: 'like-new',
      exchangeType: 'rent',
      price: 18,
      rentalDuration: 'Per week',
      deposit: 45,
      images: [
        'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=900&h=675&fit=crop',
      ],
      campus: 'Greenfield Main Campus',
      pickupLocation: 'North Quad Study Lounge',
      seller: aarav._id,
      keywords: ['headphones', 'sony', 'noise canceling', 'audio', 'study'],
      views: 215,
      isFeatured: true,
    },
    {
      title: 'Arduino Uno R3 Complete Electronics Lab Kit',
      description: 'Includes breadboard, jumper wires, ultrasonic sensor, LCD display, LEDs, resistors, and servo motor. Great for intro embedded systems or weekend hackathon builds.',
      category: 'Lab Equipment',
      condition: 'good',
      exchangeType: 'lend',
      price: 0,
      rentalDuration: 'Up to 3 weeks',
      deposit: 15,
      images: [
        'https://images.unsplash.com/photo-1553406830-ef2513450d76?w=900&h=675&fit=crop',
      ],
      campus: 'Greenfield Main Campus',
      pickupLocation: 'Innovation Lab Lobby',
      seller: ananya._id,
      keywords: ['arduino', 'electronics', 'lab', 'kit', 'hackathon'],
      views: 163,
      isFeatured: true,
    },
    {
      title: 'Minimalist Architect LED Desk Lamp',
      description: 'Warm and cool color temperature dimming with wireless phone charging pad built into the base. Moving off-campus so happy to pass it on for free to a freshman!',
      category: 'Hostel Essentials',
      condition: 'like-new',
      exchangeType: 'donate',
      price: 0,
      images: [
        'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=900&h=675&fit=crop',
      ],
      campus: 'Greenfield Main Campus',
      pickupLocation: 'Hostel B Reception',
      seller: aarav._id,
      keywords: ['lamp', 'desk', 'led', 'hostel', 'dorm', 'free'],
      views: 311,
      isFeatured: true,
    },
    {
      title: 'Introduction to Algorithms (CLRS 4th Ed.)',
      description: 'Clean hardcover copy of Cormen et al. Used for CS301. Very minimal pencil notes in margins, easily erasable. Ideal for interview prep too.',
      category: 'Books & Notes',
      condition: 'like-new',
      exchangeType: 'sell',
      price: 38,
      images: [
        'https://images.unsplash.com/photo-1532012197267-da84d127e765?w=900&h=675&fit=crop',
      ],
      campus: 'Greenfield Main Campus',
      pickupLocation: 'CS Building Atrium',
      seller: aarav._id,
      keywords: ['algorithms', 'clrs', 'cs', 'coding', 'textbook'],
      views: 178,
      isFeatured: false,
    },
    {
      title: 'Seeking: Portable Drawing Board (A2 Size)',
      description: 'Looking to buy or rent an A2 adjustable wooden or acrylic drafting board for Architecture Studio I. Happy to pick up anywhere on campus this week.',
      category: 'Stationery',
      condition: 'good',
      exchangeType: 'buy',
      price: 35,
      images: [
        'https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?w=900&h=675&fit=crop',
      ],
      campus: 'Greenfield Main Campus',
      pickupLocation: 'Design Studio Annex',
      seller: maya._id,
      keywords: ['drafting', 'architecture', 'drawing board', 'stationery'],
      views: 49,
      isFeatured: false,
    },
    {
      title: 'Cotton Lab Coat (Size M) + Safety Goggles',
      description: 'Freshly laundered 100% cotton lab coat with anti-fog indirect-vent chemical goggles. Used one semester for General Chemistry lab.',
      category: 'Lab Equipment',
      condition: 'good',
      exchangeType: 'donate',
      price: 0,
      images: [
        'https://images.unsplash.com/photo-1582719471384-894fbb16e074?w=900&h=675&fit=crop',
      ],
      campus: 'Greenfield Main Campus',
      pickupLocation: 'Chemistry Wing Lockers',
      seller: kabir._id,
      keywords: ['lab coat', 'goggles', 'chemistry', 'safety', 'free'],
      views: 127,
      isFeatured: false,
    },
    {
      title: 'Looking to Borrow: DSLR Camera for Club Event',
      description: 'Need a DSLR or mirrorless camera for our weekend Sustainability Summit on campus. Experienced photographer, will take great care and return Monday morning.',
      category: 'Electronics',
      condition: 'good',
      exchangeType: 'borrow',
      price: 0,
      rentalDuration: 'Weekend (2 days)',
      images: [
        'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=900&h=675&fit=crop',
      ],
      campus: 'Greenfield Main Campus',
      pickupLocation: 'Student Union Media Desk',
      seller: maya._id,
      keywords: ['camera', 'dslr', 'event', 'borrow', 'photography'],
      views: 68,
      isFeatured: false,
    },
    {
      title: 'Yonex Astrox Badminton Racket Pair + Shuttles',
      description: 'Two lightweight carbon-graphite rackets with intact string tension and a half tube of feather shuttlecocks. Great for evening court sessions.',
      category: 'Sports & Fitness',
      condition: 'good',
      exchangeType: 'lend',
      price: 0,
      rentalDuration: 'Per weekend',
      images: [
        'https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?w=900&h=675&fit=crop',
      ],
      campus: 'Greenfield Main Campus',
      pickupLocation: 'Indoor Sports Complex',
      seller: rohan._id,
      keywords: ['badminton', 'yonex', 'racket', 'sports', 'fitness'],
      views: 103,
      isFeatured: false,
    },
    {
      title: 'Waterproof Minimalist Laptop Backpack (22L)',
      description: 'Charcoal recycled polyester commuter backpack with padded 16-inch laptop sleeve, hidden passport pocket, and bottle holder. Barely worn.',
      category: 'Clothing & Accessories',
      condition: 'like-new',
      exchangeType: 'sell',
      price: 32,
      images: [
        'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=900&h=675&fit=crop',
      ],
      campus: 'Greenfield Main Campus',
      pickupLocation: 'Student Union Café',
      seller: ananya._id,
      keywords: ['backpack', 'bag', 'laptop', 'waterproof', 'commute'],
      views: 156,
      isFeatured: false,
    },
    {
      title: 'Electric Gooseneck Kettle (1L Stainless)',
      description: 'Fast-boil stainless steel kettle with auto shut-off and keep-warm mode. Clean interior, descaled recently. Ideal for late-night tea or pour-over coffee.',
      category: 'Hostel Essentials',
      condition: 'good',
      exchangeType: 'sell',
      price: 22,
      images: [
        'https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?w=900&h=675&fit=crop',
      ],
      campus: 'Greenfield Main Campus',
      pickupLocation: 'South Commons Lounge',
      seller: rohan._id,
      keywords: ['kettle', 'coffee', 'dorm', 'hostel', 'kitchen'],
      views: 88,
      isFeatured: false,
    },
    {
      title: 'Mechanical Engineering Drafting Kit',
      description: 'Staedtler precision compass set, T-square, 45/60 degree set squares, and carrying tube. Used for one semester of Engineering Graphics.',
      category: 'Stationery',
      condition: 'like-new',
      exchangeType: 'sell',
      price: 24,
      images: [
        'https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?w=900&h=675&fit=crop',
      ],
      campus: 'Greenfield Main Campus',
      pickupLocation: 'Mechanical Workshop Gate',
      seller: rohan._id,
      keywords: ['drafting', 'stationery', 'compass', 'engineering', 'staedtler'],
      views: 74,
      isFeatured: false,
    },
    {
      title: 'Natural Cork Non-Slip Yoga Mat (6mm)',
      description: 'Eco-friendly antimicrobial cork yoga mat with cotton carrying strap. Only used indoors for morning stretches.',
      category: 'Sports & Fitness',
      condition: 'like-new',
      exchangeType: 'sell',
      price: 19,
      images: [
        'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=900&h=675&fit=crop',
      ],
      campus: 'Greenfield Main Campus',
      pickupLocation: 'Wellness Center Entrance',
      seller: ananya._id,
      keywords: ['yoga', 'mat', 'fitness', 'cork', 'eco'],
      views: 61,
      isFeatured: false,
    },
    {
      title: 'Data Structures & DBMS Exam Prep Bundle',
      description: 'Printed lecture summaries, past 5 years of midterm papers with solutions, and neatly tabbed flashcards. Free to anyone taking CS204 this term!',
      category: 'Books & Notes',
      condition: 'good',
      exchangeType: 'donate',
      price: 0,
      images: [
        'https://images.unsplash.com/photo-1488190211105-8b0e65b80b4e?w=900&h=675&fit=crop',
      ],
      campus: 'Greenfield Main Campus',
      pickupLocation: 'Central Library 2nd Floor',
      seller: aarav._id,
      keywords: ['notes', 'dbms', 'dsa', 'exam', 'free'],
      views: 204,
      isFeatured: false,
    },
  ]);

  // Seed Requests & Exchanges
  const completedReq = await Request.create({
    listing: listings[6]._id,
    requester: ananya._id,
    owner: aarav._id,
    type: 'sell',
    offerPrice: 35,
    message: 'Hey Aarav! Could I pick up CLRS after my afternoon lab on Thursday?',
    status: 'completed',
    responseNote: 'Yes! Meet me outside CS Atrium at 4:30 PM.',
  });

  const pendingReq = await Request.create({
    listing: listings[0]._id,
    requester: maya._id,
    owner: aarav._id,
    type: 'sell',
    offerPrice: 52,
    message: 'Hi! Is the TI-84 still available? I need one for Calculus II this week.',
    status: 'pending',
  });

  await Request.create({
    listing: listings[4]._id,
    requester: kabir._id,
    owner: ananya._id,
    type: 'lend',
    duration: '2 weeks',
    message: 'Building a quick sensor prototype for Physics lab. Can return within 14 days!',
    status: 'pending',
  });

  const completedExchange = await Exchange.create({
    listing: listings[6]._id,
    request: completedReq._id,
    provider: aarav._id,
    receiver: ananya._id,
    exchangeType: 'sell',
    agreedPrice: 35,
    meetupLocation: 'CS Building Atrium',
    status: 'completed',
    providerConfirmed: true,
    receiverConfirmed: true,
    completedAt: new Date(Date.now() - 5 * 86400000),
  });

  await Review.create([
    {
      exchange: completedExchange._id,
      listing: listings[6]._id,
      reviewer: ananya._id,
      reviewee: aarav._id,
      rating: 5,
      comment: 'Super punctual and the book was practically brand new. Smooth campus exchange!',
    },
    {
      exchange: completedExchange._id,
      listing: listings[6]._id,
      reviewer: aarav._id,
      reviewee: ananya._id,
      rating: 5,
      comment: 'Friendly, quick communication, and right on time at the CS Atrium.',
    },
  ]);

  // Seed Conversations & Messages
  const convo1 = await Conversation.create({
    participants: [aarav._id, maya._id],
    listing: listings[0]._id,
    lastMessage: 'Sure! I can bring it to the Central Library at 3 PM tomorrow.',
    lastMessageSender: aarav._id,
    lastMessageAt: new Date(Date.now() - 25 * 60000),
    unreadCounts: { [maya._id.toString()]: 1 },
  });

  await Message.insertMany([
    {
      conversation: convo1._id,
      sender: maya._id,
      text: 'Hi Aarav! Is the TI-84 Plus CE still available?',
      readBy: [maya._id, aarav._id],
      createdAt: new Date(Date.now() - 60 * 60000),
    },
    {
      conversation: convo1._id,
      sender: aarav._id,
      text: 'Hey Maya, yes it is! Comes with the charging cable and slide cover.',
      readBy: [aarav._id, maya._id],
      createdAt: new Date(Date.now() - 45 * 60000),
    },
    {
      conversation: convo1._id,
      sender: maya._id,
      text: 'Awesome! Would you be open to $52 and meeting near the library?',
      readBy: [maya._id, aarav._id],
      createdAt: new Date(Date.now() - 35 * 60000),
    },
    {
      conversation: convo1._id,
      sender: aarav._id,
      text: 'Sure! I can bring it to the Central Library at 3 PM tomorrow.',
      readBy: [aarav._id],
      createdAt: new Date(Date.now() - 25 * 60000),
    },
  ]);

  const convo2 = await Conversation.create({
    participants: [aarav._id, ananya._id],
    listing: listings[4]._id,
    lastMessage: 'Thanks again for lending the Arduino kit last sprint!',
    lastMessageSender: aarav._id,
    lastMessageAt: new Date(Date.now() - 2 * 86400000),
    unreadCounts: {},
  });

  await Message.insertMany([
    {
      conversation: convo2._id,
      sender: ananya._id,
      text: 'Let me know if you need the ultrasonic sensor again for your robotics demo.',
      readBy: [ananya._id, aarav._id],
      createdAt: new Date(Date.now() - 2.1 * 86400000),
    },
    {
      conversation: convo2._id,
      sender: aarav._id,
      text: 'Thanks again for lending the Arduino kit last sprint!',
      readBy: [aarav._id, ananya._id],
      createdAt: new Date(Date.now() - 2 * 86400000),
    },
  ]);

  // Seed Wishlist
  await Wishlist.insertMany([
    { user: aarav._id, listing: listings[1]._id },
    { user: aarav._id, listing: listings[4]._id },
    { user: maya._id, listing: listings[0]._id },
    { user: maya._id, listing: listings[5]._id },
  ]);

  // Seed Notifications
  await Notification.insertMany([
    {
      user: aarav._id,
      type: 'request',
      title: 'New exchange request',
      message: 'Maya Lin sent an offer of $52 for TI-84 Plus CE Graphing Calculator.',
      link: '/dashboard/requests',
      isRead: false,
    },
    {
      user: aarav._id,
      type: 'review',
      title: 'New 5-star review',
      message: 'Ananya Nair left you a 5-star review on your completed exchange.',
      link: '/dashboard/reviews',
      isRead: true,
    },
    {
      user: maya._id,
      type: 'message',
      title: 'New message from Aarav Mehta',
      message: 'Sure! I can bring it to the Central Library at 3 PM tomorrow.',
      link: '/messages',
      isRead: false,
    },
  ]);

  // Seed a sample Report for Admin moderation testing
  await Report.create({
    reporter: rohan._id,
    targetType: 'listing',
    targetListing: listings[9]._id,
    reason: 'Missing pickup details',
    details: 'Demo report for admin moderation queue review: please verify exact date and campus event desk.',
    status: 'pending',
  });

  console.log('[Seed] CampusCycle database seeded successfully!');
  console.log('  Demo Student Account: aarav.mehta@campus.edu / Password123!');
  console.log('  Demo Admin Account:   admin@campuscycle.edu / AdminPassword123!');
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('[Seed Error]', err);
  process.exit(1);
});
