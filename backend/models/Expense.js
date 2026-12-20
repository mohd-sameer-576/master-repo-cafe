import mongoose from 'mongoose';

const expenseSchema = new mongoose.Schema(
  {
    businessId: { type: String, required: true, default: 'default-business', index: true },
    title: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ['ingredients', 'utilities', 'rent', 'salaries', 'maintenance', 'marketing', 'other'],
      default: 'other',
      index: true,
    },
    amount: { type: Number, required: true, min: 0 },
    paymentMethod: { type: String, enum: ['cash', 'upi', 'card', 'bank_transfer'], default: 'cash' },
    expenseDate: { type: Date, default: Date.now, index: true },
    description: String,
    receiptUrl: String,
    isRecurring: { type: Boolean, default: false },
    staffId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

expenseSchema.index({ businessId: 1, expenseDate: -1 });

const Expense = mongoose.model('Expense', expenseSchema);
export default Expense;
