import mongoose from 'mongoose';

const stockLogSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ['in', 'out', 'adjustment', 'wastage', 'order_deduction'], required: true },
    quantity: { type: Number, required: true },
    note: String,
    staffId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const inventoryItemSchema = new mongoose.Schema(
  {
    businessId: { type: String, required: true, default: 'default-business', index: true },
    name: { type: String, required: true, trim: true },
    sku: { type: String, trim: true },
    unit: { type: String, default: 'kg', trim: true },
    currentStock: { type: Number, default: 0 },
    minStockAlert: { type: Number, default: 5 },
    costPerUnit: { type: Number, default: 0, min: 0 },
    supplierId: { type: mongoose.Schema.Types.ObjectId, ref: 'Supplier' },
    expiryDate: Date,
    logs: { type: [stockLogSchema], default: [] },
  },
  { timestamps: true }
);

inventoryItemSchema.index({ businessId: 1, name: 1 });

const InventoryItem = mongoose.model('InventoryItem', inventoryItemSchema);
export default InventoryItem;
