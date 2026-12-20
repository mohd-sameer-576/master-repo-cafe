import mongoose from 'mongoose';

const paymentSchema = new mongoose.Schema(
  {
    businessId: { type: String, required: true, default: 'default-business', index: true },
    orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true, index: true },
    orderNumber: String,
    method: { type: String, enum: ['cash', 'upi', 'card', 'online'], required: true },
    provider: { type: String, default: 'manual' },
    amount: { type: Number, required: true, min: 0 },
    transactionId: { type: String, trim: true },
    status: {
      type: String,
      enum: ['pending', 'completed', 'refunded', 'failed'],
      default: 'completed',
    },
    refundedAmount: { type: Number, default: 0 },
    refundReason: String,
    staffId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

paymentSchema.index({ businessId: 1, createdAt: -1 });

const Payment = mongoose.model('Payment', paymentSchema);
export default Payment;
