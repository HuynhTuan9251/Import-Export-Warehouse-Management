import mongoose from 'mongoose';

const exportOrderItemSchema = new mongoose.Schema({
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true,
  },
  quantity: {
    type: Number,
    required: true,
    min: 1,
  },
  unitPrice: {
    type: Number,
    required: true,
    min: 0,
  },
}, { _id: false });

const exportOrderSchema = new mongoose.Schema({
  code: {
    type: String,
    required: true,
    unique: true,
  },
  customerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Customer',
    required: [true, 'Khách hàng là bắt buộc'],
  },
  warehouseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Warehouse',
    required: [true, 'Kho xuất là bắt buộc'],
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending',
  },
  items: {
    type: [exportOrderItemSchema],
    validate: {
      validator: (v) => v.length > 0,
      message: 'Phiếu xuất phải có ít nhất 1 sản phẩm',
    },
  },
  totalValue: {
    type: Number,
    default: 0,
  },
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  approvedAt: {
    type: Date,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Auto-calculate totalValue before save
exportOrderSchema.pre('save', function (next) {
  if (this.items && this.items.length > 0) {
    this.totalValue = this.items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
  }
  next();
});

const ExportOrder = mongoose.model('ExportOrder', exportOrderSchema);
export default ExportOrder;
