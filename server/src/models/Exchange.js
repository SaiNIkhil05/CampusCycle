import mongoose from 'mongoose';

const exchangeSchema = new mongoose.Schema(
  {
    listing: { type: mongoose.Schema.Types.ObjectId, ref: 'Listing', required: true },
    request: { type: mongoose.Schema.Types.ObjectId, ref: 'Request' },
    provider: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    receiver: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    exchangeType: {
      type: String,
      required: true,
      enum: ['buy', 'sell', 'rent', 'borrow', 'lend', 'donate'],
    },
    agreedPrice: { type: Number, default: 0, min: 0 },
    meetupLocation: { type: String, default: '' },
    status: {
      type: String,
      enum: ['scheduled', 'completed', 'cancelled'],
      default: 'scheduled',
    },
    providerConfirmed: { type: Boolean, default: false },
    receiverConfirmed: { type: Boolean, default: false },
    completedAt: { type: Date },
  },
  { timestamps: true }
);

exchangeSchema.index({ provider: 1, status: 1 });
exchangeSchema.index({ receiver: 1, status: 1 });
exchangeSchema.index({ listing: 1 });

export default mongoose.model('Exchange', exchangeSchema);
