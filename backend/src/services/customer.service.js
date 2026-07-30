import Customer from '../models/Customer.js';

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
    Customer.find(filter).sort({ createdAt: -1 }).skip(skip).limit(parseInt(limit)),
    Customer.countDocuments(filter),
  ]);

  return { items, total, page: parseInt(page), totalPages: Math.ceil(total / parseInt(limit)) };
};

export const getById = async (id) => {
  const customer = await Customer.findById(id);
  if (!customer) {
    const error = new Error('Khách hàng không tồn tại');
    error.statusCode = 404;
    throw error;
  }
  return customer;
};

export const create = async (data) => {
  return Customer.create(data);
};

export const update = async (id, data) => {
  const customer = await Customer.findByIdAndUpdate(id, data, { new: true, runValidators: true });
  if (!customer) {
    const error = new Error('Khách hàng không tồn tại');
    error.statusCode = 404;
    throw error;
  }
  return customer;
};

export const remove = async (id) => {
  const customer = await Customer.findByIdAndDelete(id);
  if (!customer) {
    const error = new Error('Khách hàng không tồn tại');
    error.statusCode = 404;
    throw error;
  }
  return customer;
};
