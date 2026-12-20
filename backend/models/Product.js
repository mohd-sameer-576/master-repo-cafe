import mongoose from 'mongoose';

const variationSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const addonSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const recipeIngredientSchema = new mongoose.Schema(
  {
    inventoryItemId: { type: mongoose.Schema.Types.ObjectId, ref: 'InventoryItem', required: true },
    quantity: { type: Number, required: true, min: 0.001 },
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    businessId: { type: String, required: true, default: 'default-business', index: true },
    name: { type: String, required: true, trim: true, maxlength: 150 },
    description: { type: String, trim: true, maxlength: 500 },
    categoryId: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true, index: true },
    subcategory: { type: String, trim: true },
    price: { type: Number, required: true, min: 0 },
    taxRate: { type: Number, default: 5, min: 0, max: 100 },
    imageUrl: { type: String, default: '' },
    imagePublicId: { type: String, default: '' },
    variations: { type: [variationSchema], default: [] },
    addons: { type: [addonSchema], default: [] },
    isAvailable: { type: Boolean, default: true, index: true },
    isFeatured: { type: Boolean, default: false },
    recipeIngredients: { type: [recipeIngredientSchema], default: [] },
  },
  { timestamps: true }
);

productSchema.index({ businessId: 1, categoryId: 1, isAvailable: 1 });
productSchema.index({ name: 'text', description: 'text' });

const Product = mongoose.model('Product', productSchema);
export default Product;
