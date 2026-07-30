import * as productService from '../services/product.service.js';

export const getAll = async (req, res, next) => {
  try {
    const result = await productService.getAll(req.query);
    res.json(result);
  } catch (error) { next(error); }
};

export const getById = async (req, res, next) => {
  try {
    const product = await productService.getById(req.params.id);
    res.json(product);
  } catch (error) { next(error); }
};

export const create = async (req, res, next) => {
  try {
    const product = await productService.create(req.body);
    res.status(201).json(product);
  } catch (error) { next(error); }
};

export const update = async (req, res, next) => {
  try {
    const product = await productService.update(req.params.id, req.body);
    res.json(product);
  } catch (error) { next(error); }
};

export const remove = async (req, res, next) => {
  try {
    await productService.remove(req.params.id);
    res.json({ message: 'Xóa sản phẩm thành công' });
  } catch (error) { next(error); }
};

export const getCategories = async (req, res, next) => {
  try {
    const categories = await productService.getCategories();
    res.json(categories);
  } catch (error) { next(error); }
};
