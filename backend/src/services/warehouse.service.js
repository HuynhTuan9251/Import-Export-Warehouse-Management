import Warehouse from '../models/Warehouse.js';

export const getAll = async () => {
  return Warehouse.find().sort({ name: 1 });
};

export const getById = async (id) => {
  const warehouse = await Warehouse.findById(id);
  if (!warehouse) {
    const error = new Error('Kho không tồn tại');
    error.statusCode = 404;
    throw error;
  }
  return warehouse;
};

export const create = async (data) => {
  return Warehouse.create(data);
};

export const update = async (id, data) => {
  const warehouse = await Warehouse.findByIdAndUpdate(id, data, { new: true, runValidators: true });
  if (!warehouse) {
    const error = new Error('Kho không tồn tại');
    error.statusCode = 404;
    throw error;
  }
  return warehouse;
};

export const remove = async (id) => {
  const warehouse = await Warehouse.findByIdAndDelete(id);
  if (!warehouse) {
    const error = new Error('Kho không tồn tại');
    error.statusCode = 404;
    throw error;
  }
  return warehouse;
};
