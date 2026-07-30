import Supplier from '../models/Supplier.js';

export const getAll = async (query = {}) => {
  const { search, page = 1, limit = 20 } = query;
  const filter = {};

  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { phone: { $regex: search, $options: 'i' } },
    ];
  }

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const [items, total] = await Promise.all([
    Supplier.find(filter).sort({ createdAt: -1 }).skip(skip).limit(parseInt(limit)),
    Supplier.countDocuments(filter),
  ]);

  return { items, total, page: parseInt(page), totalPages: Math.ceil(total / parseInt(limit)) };
};

export const getById = async (id) => {
  const supplier = await Supplier.findById(id);
  if (!supplier) {
    const error = new Error('Nhà cung cấp không tồn tại');
    error.statusCode = 404;
    throw error;
  }
  return supplier;
};

export const create = async (data) => {
  return Supplier.create(data);
};

export const update = async (id, data) => {
  const supplier = await Supplier.findByIdAndUpdate(id, data, { new: true, runValidators: true });
  if (!supplier) {
    const error = new Error('Nhà cung cấp không tồn tại');
    error.statusCode = 404;
    throw error;
  }
  return supplier;
};

export const remove = async (id) => {
  const supplier = await Supplier.findByIdAndDelete(id);
  if (!supplier) {
    const error = new Error('Nhà cung cấp không tồn tại');
    error.statusCode = 404;
    throw error;
  }
  return supplier;
};
