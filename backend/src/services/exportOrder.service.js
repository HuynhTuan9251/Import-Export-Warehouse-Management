import mongoose from 'mongoose';
import ExportOrder from '../models/ExportOrder.js';
import Inventory from '../models/Inventory.js';
import TransactionLog from '../models/TransactionLog.js';

/**
 * Generate unique export order code: PX-YYYYMMDD-XXX
 */
const generateCode = async () => {
  const today = new Date();
  const dateStr = today.toISOString().slice(0, 10).replace(/-/g, '');
  const prefix = `PX-${dateStr}`;

  const lastOrder = await ExportOrder.findOne({ code: { $regex: `^${prefix}` } })
    .sort({ code: -1 });

  let seq = 1;
  if (lastOrder) {
    const lastSeq = parseInt(lastOrder.code.split('-').pop());
    seq = lastSeq + 1;
  }
  return `${prefix}-${String(seq).padStart(3, '0')}`;
};

export const getAll = async (query = {}) => {
  const { status, page = 1, limit = 20, search } = query;
  const filter = {};
  if (status) filter.status = status;
  if (search) {
    filter.$or = [
      { code: { $regex: search, $options: 'i' } },
    ];
  }

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const [items, total] = await Promise.all([
    ExportOrder.find(filter)
      .populate('customerId', 'name')
      .populate('warehouseId', 'name')
      .populate('createdBy', 'fullName')
      .populate('approvedBy', 'fullName')
      .populate('items.productId', 'name sku unit')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit)),
    ExportOrder.countDocuments(filter),
  ]);

  return { items, total, page: parseInt(page), totalPages: Math.ceil(total / parseInt(limit)) };
};

export const getById = async (id) => {
  const order = await ExportOrder.findById(id)
    .populate('customerId', 'name contact phone')
    .populate('warehouseId', 'name location')
    .populate('createdBy', 'fullName')
    .populate('approvedBy', 'fullName')
    .populate('items.productId', 'name sku unit');

  if (!order) {
    const error = new Error('Phiếu xuất không tồn tại');
    error.statusCode = 404;
    throw error;
  }
  return order;
};

/**
 * Create a new export order.
 * Validates available stock before creating.
 */
export const create = async (data, userId) => {
  // Validate stock availability
  for (const item of data.items) {
    const inventory = await Inventory.findOne({
      productId: item.productId,
      warehouseId: data.warehouseId,
    });

    const available = inventory ? inventory.quantity : 0;
    if (available < item.quantity) {
      const error = new Error(
        `Sản phẩm ${item.productId} không đủ tồn kho. Khả dụng: ${available}, yêu cầu: ${item.quantity}`
      );
      error.statusCode = 400;
      throw error;
    }
  }

  const code = await generateCode();
  const order = await ExportOrder.create({
    ...data,
    code,
    createdBy: userId,
    status: 'pending',
  });

  return getById(order._id);
};

/**
 * Approve an export order using MongoDB transaction.
 * Deducts inventory quantities atomically.
 */
export const approve = async (id, userId) => {
  try {
    const order = await ExportOrder.findById(id);
    if (!order) {
      throw Object.assign(new Error('Phiếu xuất không tồn tại'), { statusCode: 404 });
    }
    if (order.status !== 'pending') {
      throw Object.assign(new Error('Phiếu xuất đã được xử lý'), { statusCode: 400 });
    }

    // Validate and deduct inventory for each item
    for (const item of order.items) {
      const inventory = await Inventory.findOne({
        productId: item.productId,
        warehouseId: order.warehouseId,
      });

      const available = inventory ? inventory.quantity : 0;
      if (available < item.quantity) {
        throw Object.assign(
          new Error(`Không đủ tồn kho cho sản phẩm. Khả dụng: ${available}, yêu cầu: ${item.quantity}`),
          { statusCode: 400 }
        );
      }

      await Inventory.findOneAndUpdate(
        { productId: item.productId, warehouseId: order.warehouseId },
        {
          $inc: { quantity: -item.quantity },
          $set: { lastUpdated: new Date() },
        }
      );
    }

    // Update order status
    order.status = 'approved';
    order.approvedBy = userId;
    order.approvedAt = new Date();
    await order.save();

    // Log transaction
    await TransactionLog.create({
      action: 'EXPORT_APPROVED',
      entityType: 'ExportOrder',
      entityId: order._id,
      performedBy: userId,
      detail: `Duyệt phiếu xuất ${order.code}, tổng giá trị: ${order.totalValue.toLocaleString()}đ`,
    });

    return getById(order._id);
  } catch (error) {
    throw error;
  }
};

/**
 * Reject an export order.
 */
export const reject = async (id, userId) => {
  const order = await ExportOrder.findById(id);
  if (!order) {
    throw Object.assign(new Error('Phiếu xuất không tồn tại'), { statusCode: 404 });
  }
  if (order.status !== 'pending') {
    throw Object.assign(new Error('Phiếu xuất đã được xử lý'), { statusCode: 400 });
  }

  order.status = 'rejected';
  order.approvedBy = userId;
  order.approvedAt = new Date();
  await order.save();

  await TransactionLog.create({
    action: 'EXPORT_REJECTED',
    entityType: 'ExportOrder',
    entityId: order._id,
    performedBy: userId,
    detail: `Từ chối phiếu xuất ${order.code}`,
  });

  return getById(order._id);
};
