import mongoose from 'mongoose';

const productSchema = new mongoose.Schema({
  sku: {
    type: String,
    required: [true, 'Mã SKU là bắt buộc'],
    unique: true,
    trim: true,
    uppercase: true,
  },
  name: {
    type: String,
    required: [true, 'Tên sản phẩm là bắt buộc'],
    trim: true,
    maxlength: 200,
  },
  category: {
    type: String,
    trim: true,
    default: '',
  },
  unit: {
    type: String,
    required: [true, 'Đơn vị tính là bắt buộc'],
    trim: true,
  },
  minStock: {
    type: Number,
    default: 10,
    min: 0,
  },
  importPrice: {
    type: Number,
    default: 0,
    min: 0,
  },
  exportPrice: {
    type: Number,
    default: 0,
    min: 0,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
}, { timestamps: true });

productSchema.index({ name: 'text', sku: 'text' });

const Product = mongoose.model('Product', productSchema);
export default Product;
