import mongoose from 'mongoose';
import ImportOrder from '../models/ImportOrder.js';
import Inventory from '../models/Inventory.js';
import TransactionLog from '../models/TransactionLog.js';

/**
 * Generate unique import order code: PN-YYYYMMDD-XXX
 */
const generateCode = async () => {
  const today = new Date();
  const dateStr = today.toISOString().slice(0, 10).replace(/-/g, '');
  const prefix = `PN-${dateStr}`;

  const lastOrder = await ImportOrder.findOne({ code: { $regex: `^${prefix}` } })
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
    ImportOrder.find(filter)
      .populate('supplierId', 'name')
      .populate('warehouseId', 'name')
      .populate('createdBy', 'fullName')
      .populate('approvedBy', 'fullName')
      .populate('items.productId', 'name sku unit')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit)),
    ImportOrder.countDocuments(filter),
  ]);

  return { items, total, page: parseInt(page), totalPages: Math.ceil(total / parseInt(limit)) };
};

export const getById = async (id) => {
  const order = await ImportOrder.findById(id)
    .populate('supplierId', 'name contact phone')
    .populate('warehouseId', 'name location')
    .populate('createdBy', 'fullName')
    .populate('approvedBy', 'fullName')
    .populate('items.productId', 'name sku unit');

  if (!order) {
    const error = new Error('Phiếu nhập không tồn tại');
    error.statusCode = 404;
    throw error;
  }
  return order;
};

/**
 * Create a new import order with status 'pending'.
 */
export const create = async (data, userId) => {
  const code = await generateCode();
  const order = await ImportOrder.create({
    ...data,
    code,
    createdBy: userId,
    status: 'pending',
  });

  return getById(order._id);
};

/**
 * Approve an import order using MongoDB transaction.
 * Updates Inventory quantities atomically.
 */
export const approve = async (id, userId) => {
  try {
    const order = await ImportOrder.findById(id);
    if (!order) {
      throw Object.assign(new Error('Phiếu nhập không tồn tại'), { statusCode: 404 });
    }
    if (order.status !== 'pending') {
      throw Object.assign(new Error('Phiếu nhập đã được xử lý'), { statusCode: 400 });
    }

    // Update inventory for each item
    for (const item of order.items) {
      await Inventory.findOneAndUpdate(
        { productId: item.productId, warehouseId: order.warehouseId },
        {
          $inc: { quantity: item.quantity },
          $set: { lastUpdated: new Date() },
        },
        { upsert: true }
      );
    }

    // Update order status
    order.status = 'approved';
    order.approvedBy = userId;
    order.approvedAt = new Date();
    await order.save();

    // Log transaction
    await TransactionLog.create({
      action: 'IMPORT_APPROVED',
      entityType: 'ImportOrder',
      entityId: order._id,
      performedBy: userId,
      detail: `Duyệt phiếu nhập ${order.code}, tổng giá trị: ${order.totalValue.toLocaleString()}đ`,
    });

    return getById(order._id);
  } catch (error) {
    throw error;
  }
};

/**
 * Reject an import order.
 */
export const reject = async (id, userId) => {
  const order = await ImportOrder.findById(id);
  if (!order) {
    throw Object.assign(new Error('Phiếu nhập không tồn tại'), { statusCode: 404 });
  }
  if (order.status !== 'pending') {
    throw Object.assign(new Error('Phiếu nhập đã được xử lý'), { statusCode: 400 });
  }

  order.status = 'rejected';
  order.approvedBy = userId;
  order.approvedAt = new Date();
  await order.save();

  await TransactionLog.create({
    action: 'IMPORT_REJECTED',
    entityType: 'ImportOrder',
    entityId: order._id,
    performedBy: userId,
    detail: `Từ chối phiếu nhập ${order.code}`,
  });

  return getById(order._id);
};
