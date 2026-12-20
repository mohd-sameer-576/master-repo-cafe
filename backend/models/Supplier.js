import mongoose from 'mongoose';

const supplierSchema = new mongoose.Schema(
  {
    businessId: { type: String, required: true, default: 'default-business', index: true },
    name: { type: String, required: true, trim: true },
    contactPerson: { type: String, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, trim: true, lowercase: true },
    address: String,
    gstin: String,
    outstandingBalance: { type: Number, default: 0 },
    notes: String,
  },
  { timestamps: true }
);

supplierSchema.index({ businessId: 1, name: 1 });

const Supplier = mongoose.model('Supplier', supplierSchema);
export default Supplier;
