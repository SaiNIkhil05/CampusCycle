import mongoose from 'mongoose';

const requestSchema = new mongoose.Schema(
  {
    listing: { type: mongoose.Schema.Types.ObjectId, ref: 'Listing', required: true },
    requester: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    type: {
      type: String,
      required: true,
      enum: ['buy', 'sell', 'rent', 'borrow', 'lend', 'donate'],
    },
    offerPrice: { type: Number, default: 0, min: 0 },
    duration: { type: String, default: '' },
    message: { type: String, default: '', maxlength: 1000 },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'rejected', 'cancelled', 'completed'],
      default: 'pending',
    },
    responseNote: { type: String, default: '', maxlength: 500 },
  },
  { timestamps: true }
);

requestSchema.index({ owner: 1, status: 1, createdAt: -1 });
requestSchema.index({ requester: 1, status: 1, createdAt: -1 });
requestSchema.index({ listing: 1 });

export default mongoose.model('Request', requestSchema);
