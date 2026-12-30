import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true, maxlength: 100 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 6, select: false },
    college: { type: String, required: true, trim: true },
    studentId: { type: String, required: true, trim: true },
    department: { type: String, required: true, trim: true },
    yearOfStudy: {
      type: String,
      required: true,
      enum: ['1st Year', '2nd Year', '3rd Year', '4th Year', 'Graduate', 'PhD'],
    },
    role: { type: String, enum: ['student', 'admin'], default: 'student' },
    avatar: { type: String, default: '' },
    bio: { type: String, default: '', maxlength: 400 },
    campusLocation: { type: String, default: '' },
    verificationStatus: {
      type: String,
      enum: ['unverified', 'pending', 'verified', 'rejected'],
      default: 'unverified',
    },
    verificationEmail: { type: String, default: '', lowercase: true, trim: true },
    verificationNote: { type: String, default: '' },
    verificationRequestedAt: { type: Date },
    verifiedAt: { type: Date },
    ratingAvg: { type: Number, default: 0, min: 0, max: 5 },
    ratingCount: { type: Number, default: 0 },
    completedExchanges: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
    lastSeen: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

userSchema.index({ college: 1, verificationStatus: 1 });
userSchema.index({ role: 1 });

userSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.comparePassword = async function comparePassword(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

userSchema.methods.toPublicProfile = function toPublicProfile() {
  return {
    _id: this._id,
    fullName: this.fullName,
    college: this.college,
    department: this.department,
    yearOfStudy: this.yearOfStudy,
    avatar: this.avatar,
    bio: this.bio,
    campusLocation: this.campusLocation,
    verificationStatus: this.verificationStatus,
    ratingAvg: this.ratingAvg,
    ratingCount: this.ratingCount,
    completedExchanges: this.completedExchanges,
    createdAt: this.createdAt,
  };
};

export default mongoose.model('User', userSchema);
