import Product from '../models/Product.js';

export const getAll = async (query = {}) => {
  const { search, category, isActive, page = 1, limit = 20 } = query;
  const filter = {};

  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { sku: { $regex: search, $options: 'i' } },
    ];
  }
  if (category) filter.category = category;
  if (isActive !== undefined) filter.isActive = isActive === 'true';

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const [items, total] = await Promise.all([
    Product.find(filter).sort({ createdAt: -1 }).skip(skip).limit(parseInt(limit)),
    Product.countDocuments(filter),
  ]);

  return { items, total, page: parseInt(page), totalPages: Math.ceil(total / parseInt(limit)) };
};

export const getById = async (id) => {
  const product = await Product.findById(id);
  if (!product) {
    const error = new Error('Sản phẩm không tồn tại');
    error.statusCode = 404;
    throw error;
  }
  return product;
};

export const create = async (data) => {
  return Product.create(data);
};

export const update = async (id, data) => {
  const product = await Product.findByIdAndUpdate(id, data, { new: true, runValidators: true });
  if (!product) {
    const error = new Error('Sản phẩm không tồn tại');
    error.statusCode = 404;
    throw error;
  }
  return product;
};

export const remove = async (id) => {
  const product = await Product.findByIdAndDelete(id);
  if (!product) {
    const error = new Error('Sản phẩm không tồn tại');
    error.statusCode = 404;
    throw error;
  }
  return product;
};

export const getCategories = async () => {
  return Product.distinct('category');
};
