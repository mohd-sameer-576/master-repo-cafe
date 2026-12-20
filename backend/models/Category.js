import mongoose from 'mongoose';

const categorySchema = new mongoose.Schema(
  {
    businessId: { type: String, required: true, default: 'default-business', index: true },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    description: { type: String, trim: true },
    sortOrder: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

categorySchema.index({ businessId: 1, name: 1 }, { unique: true });

const Category = mongoose.model('Category', categorySchema);
export default Category;
