import * as warehouseService from '../services/warehouse.service.js';

export const getAll = async (req, res, next) => {
  try {
    const result = await warehouseService.getAll();
    res.json(result);
  } catch (error) { next(error); }
};

export const getById = async (req, res, next) => {
  try {
    const warehouse = await warehouseService.getById(req.params.id);
    res.json(warehouse);
  } catch (error) { next(error); }
};

export const create = async (req, res, next) => {
  try {
    const warehouse = await warehouseService.create(req.body);
    res.status(201).json(warehouse);
  } catch (error) { next(error); }
};

export const update = async (req, res, next) => {
  try {
    const warehouse = await warehouseService.update(req.params.id, req.body);
    res.json(warehouse);
  } catch (error) { next(error); }
};

export const remove = async (req, res, next) => {
  try {
    await warehouseService.remove(req.params.id);
    res.json({ message: 'Xóa kho thành công' });
  } catch (error) { next(error); }
};
