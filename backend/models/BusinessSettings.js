import mongoose from 'mongoose';

const businessSettingsSchema = new mongoose.Schema(
  {
    businessId: {
      type: String,
      required: true,
      unique: true,
      default: 'default-business',
    },
    businessName: { type: String, default: 'Urban Roast Cafe & Bistro' },
    address: { type: String, default: '' },
    phone: { type: String, default: '' },
    email: { type: String, default: '' },
    gstin: { type: String, default: '' },
    logoUrl: { type: String, default: '' },
    currency: { type: String, default: 'INR' },
    currencySymbol: { type: String, default: '₹' },
    defaultTaxRate: { type: Number, default: 5 },
    invoicePrefix: { type: String, default: 'INV' },
    invoiceCounter: { type: Number, default: 1001 },
    invoiceFooter: { type: String, default: 'Thank you for dining with us!' },
    receiptPaperWidth: { type: String, enum: ['58mm', '80mm', 'A4'], default: '80mm' },
    enableLoyalty: { type: Boolean, default: true },
    loyaltyPointsPerCurrency: { type: Number, default: 1 },
  },
  { timestamps: true }
);

const BusinessSettings = mongoose.model('BusinessSettings', businessSettingsSchema);
export default BusinessSettings;
