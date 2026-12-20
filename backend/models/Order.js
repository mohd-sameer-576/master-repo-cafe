import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema(
  {
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    name: { type: String, required: true },
    quantity: { type: Number, required: true, min: 1 },
    unitPrice: { type: Number, required: true, min: 0 },
    variation: { name: String, price: Number },
    addons: [{ name: String, price: Number }],
    specialInstructions: { type: String, trim: true },
    taxRate: { type: Number, default: 5 },
    taxAmount: { type: Number, default: 0 },
    totalPrice: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const orderPaymentSchema = new mongoose.Schema(
  {
    method: { type: String, enum: ['cash', 'upi', 'card', 'online'], required: true },
    amount: { type: Number, required: true, min: 0 },
    transactionId: String,
    paidAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    businessId: { type: String, required: true, default: 'default-business', index: true },
    orderNumber: { type: String, required: true, index: true },
    invoiceNumber: { type: String, index: true },
    clientOrderUuid: { type: String, index: true }, // Offline idempotency key
    orderType: {
      type: String,
      enum: ['dine-in', 'takeaway', 'delivery'],
      default: 'dine-in',
    },
    orderSource: {
      type: String,
      enum: ['pos', 'qr', 'kiosk', 'website'],
      default: 'pos',
    },
    status: {
      type: String,
      enum: ['held', 'pending', 'confirmed', 'preparing', 'ready', 'completed', 'cancelled'],
      default: 'pending',
      index: true,
    },
    items: { type: [orderItemSchema], required: true },
    subtotal: { type: Number, required: true, min: 0 },
    taxAmount: { type: Number, default: 0, min: 0 },
    discountAmount: { type: Number, default: 0, min: 0 },
    couponCode: { type: String, trim: true },
    grandTotal: { type: Number, required: true, min: 0 },
    paymentStatus: {
      type: String,
      enum: ['unpaid', 'partial', 'paid', 'refunded'],
      default: 'unpaid',
      index: true,
    },
    payments: { type: [orderPaymentSchema], default: [] },
    tableId: { type: mongoose.Schema.Types.ObjectId, ref: 'Table' },
    tableNumber: String,
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer' },
    customerName: String,
    customerPhone: String,
    staffId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    notes: String,
    priority: { type: String, enum: ['normal', 'high'], default: 'normal' },
    prepStartedAt: Date,
    completedAt: Date,
  },
  { timestamps: true }
);

orderSchema.index({ businessId: 1, createdAt: -1 });
orderSchema.index(
  { businessId: 1, clientOrderUuid: 1 },
  { unique: true, partialFilterExpression: { clientOrderUuid: { $type: 'string' } } }
);

const Order = mongoose.model('Order', orderSchema);
export default Order;
