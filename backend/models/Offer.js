import mongoose from 'mongoose';

const offerSchema = new mongoose.Schema(
  {
    businessId: { type: String, required: true, default: 'default-business', index: true },
    title: { type: String, required: true, trim: true },
    code: { type: String, required: true, uppercase: true, trim: true },
    type: {
      type: String,
      enum: ['percentage', 'flat', 'bogo'],
      default: 'percentage',
    },
    value: { type: Number, required: true, min: 0 },
    minPurchaseAmount: { type: Number, default: 0, min: 0 },
    maxDiscountAmount: { type: Number, default: 0, min: 0 },
    startDate: { type: Date, default: Date.now },
    expiryDate: Date,
    isActive: { type: Boolean, default: true },
    usageCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

offerSchema.index({ businessId: 1, code: 1 }, { unique: true });

const Offer = mongoose.model('Offer', offerSchema);
export default Offer;
