import mongoose from 'mongoose';

const transactionLogSchema = new mongoose.Schema({
  action: {
    type: String,
    required: true,
    enum: ['IMPORT_APPROVED', 'EXPORT_APPROVED', 'IMPORT_REJECTED', 'EXPORT_REJECTED', 'STOCK_ADJUSTED', 'PRODUCT_CREATED', 'PRODUCT_UPDATED'],
  },
  entityType: {
    type: String,
    required: true,
    enum: ['ImportOrder', 'ExportOrder', 'StockAdjustment', 'Product', 'Inventory'],
  },
  entityId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
  },
  performedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
  detail: {
    type: String,
    default: '',
  },
});

transactionLogSchema.index({ timestamp: -1 });
transactionLogSchema.index({ entityType: 1, entityId: 1 });

const TransactionLog = mongoose.model('TransactionLog', transactionLogSchema);
export default TransactionLog;
