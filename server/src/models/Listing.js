import mongoose from 'mongoose';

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

const listingSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, required: true, trim: true, maxlength: 2000 },
    category: { type: String, required: true, trim: true },
    condition: {
      type: String,
      required: true,
      enum: ['new', 'like-new', 'good', 'fair'],
    },
    exchangeType: {
      type: String,
      required: true,
      enum: ['buy', 'sell', 'rent', 'borrow', 'lend', 'donate'],
    },
    price: { type: Number, default: 0, min: 0 },
    rentalDuration: { type: String, default: '' },
    deposit: { type: Number, default: 0, min: 0 },
    images: { type: [String], default: [] },
    campus: { type: String, required: true, trim: true },
    pickupLocation: { type: String, required: true, trim: true },
    contactPreference: {
      type: String,
      enum: ['chat', 'request-first'],
      default: 'chat',
    },
    status: {
      type: String,
      enum: ['available', 'reserved', 'exchanged', 'unavailable', 'removed'],
      default: 'available',
    },
    seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    views: { type: Number, default: 0 },
    keywords: { type: [String], default: [] },
    isFeatured: { type: Boolean, default: false },
  },
  { timestamps: true }
);

listingSchema.index({ title: 'text', description: 'text', category: 'text', keywords: 'text', campus: 'text' });
listingSchema.index({ category: 1, exchangeType: 1, status: 1 });
listingSchema.index({ seller: 1, status: 1 });
listingSchema.index({ price: 1, createdAt: -1 });

export default mongoose.model('Listing', listingSchema);
