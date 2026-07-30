import mongoose from 'mongoose';
import StockAdjustment from '../models/StockAdjustment.js';
import Inventory from '../models/Inventory.js';
import TransactionLog from '../models/TransactionLog.js';

export const getAll = async (query = {}) => {
  const { status, warehouseId, page = 1, limit = 20 } = query;
  const filter = {};
  if (status) filter.status = status;
  if (warehouseId) filter.warehouseId = warehouseId;

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const [items, total] = await Promise.all([
    StockAdjustment.find(filter)
      .populate('warehouseId', 'name')
      .populate('productId', 'name sku unit')
      .populate('createdBy', 'fullName')
      .populate('approvedBy', 'fullName')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit)),
    StockAdjustment.countDocuments(filter),
  ]);

  return { items, total, page: parseInt(page), totalPages: Math.ceil(total / parseInt(limit)) };
};

/**
 * Create a stock adjustment.
 * Automatically calculates systemQty and difference.
 */
export const create = async (data, userId) => {
  const inventory = await Inventory.findOne({
    productId: data.productId,
    warehouseId: data.warehouseId,
  });

  const systemQty = inventory ? inventory.quantity : 0;
  const difference = data.actualQty - systemQty;

  const adjustment = await StockAdjustment.create({
    ...data,
    systemQty,
    difference,
    createdBy: userId,
    status: 'pending',
  });

  return StockAdjustment.findById(adjustment._id)
    .populate('warehouseId', 'name')
    .populate('productId', 'name sku unit')
    .populate('createdBy', 'fullName');
};

/**
 * Approve a stock adjustment using MongoDB transaction.
 * Sets inventory to the actualQty.
 */
export const approve = async (id, userId) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const adjustment = await StockAdjustment.findById(id).session(session);
    if (!adjustment) {
      throw Object.assign(new Error('Phiếu kiểm kê không tồn tại'), { statusCode: 404 });
    }
    if (adjustment.status !== 'pending') {
      throw Object.assign(new Error('Phiếu kiểm kê đã được xử lý'), { statusCode: 400 });
    }

    // Update inventory to actual quantity
    await Inventory.findOneAndUpdate(
      { productId: adjustment.productId, warehouseId: adjustment.warehouseId },
      {
        $set: { quantity: adjustment.actualQty, lastUpdated: new Date() },
      },
      { upsert: true, session }
    );

    adjustment.status = 'approved';
    adjustment.approvedBy = userId;
    await adjustment.save({ session });

    await TransactionLog.create([{
      action: 'STOCK_ADJUSTED',
      entityType: 'StockAdjustment',
      entityId: adjustment._id,
      performedBy: userId,
      detail: `Điều chỉnh tồn kho: hệ thống ${adjustment.systemQty} → thực tế ${adjustment.actualQty} (chênh lệch: ${adjustment.difference})`,
    }], { session });

    await session.commitTransaction();

    return StockAdjustment.findById(adjustment._id)
      .populate('warehouseId', 'name')
      .populate('productId', 'name sku unit')
      .populate('createdBy', 'fullName')
      .populate('approvedBy', 'fullName');
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
};
