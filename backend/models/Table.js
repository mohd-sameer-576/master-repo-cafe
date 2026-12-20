import mongoose from 'mongoose';

const tableSchema = new mongoose.Schema(
  {
    businessId: { type: String, required: true, default: 'default-business', index: true },
    tableNumber: { type: String, required: true, trim: true },
    floor: { type: String, default: 'Main Floor', trim: true },
    capacity: { type: Number, default: 4, min: 1 },
    status: {
      type: String,
      enum: ['available', 'occupied', 'reserved'],
      default: 'available',
      index: true,
    },
    currentOrderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', default: null },
    qrToken: { type: String, required: true, unique: true },
  },
  { timestamps: true }
);

tableSchema.index({ businessId: 1, tableNumber: 1 }, { unique: true });

const Table = mongoose.model('Table', tableSchema);
export default Table;
