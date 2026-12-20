import mongoose from 'mongoose';

const customerSchema = new mongoose.Schema(
  {
    businessId: { type: String, required: true, default: 'default-business', index: true },
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, trim: true, lowercase: true },
    loyaltyPoints: { type: Number, default: 0, min: 0 },
    totalSpent: { type: Number, default: 0, min: 0 },
    visitCount: { type: Number, default: 0, min: 0 },
    membershipTier: { type: String, enum: ['regular', 'silver', 'gold', 'vip'], default: 'regular' },
    birthday: Date,
    preferences: String,
    feedbackNotes: String,
  },
  { timestamps: true }
);

customerSchema.index({ businessId: 1, phone: 1 }, { unique: true });

const Customer = mongoose.model('Customer', customerSchema);
export default Customer;
