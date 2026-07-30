import * as customerService from '../services/customer.service.js';

export const getAll = async (req, res, next) => {
  try {
    const result = await customerService.getAll(req.query);
    res.json(result);
  } catch (error) { next(error); }
};

export const getById = async (req, res, next) => {
  try {
    const customer = await customerService.getById(req.params.id);
    res.json(customer);
  } catch (error) { next(error); }
};

export const create = async (req, res, next) => {
  try {
    const customer = await customerService.create(req.body);
    res.status(201).json(customer);
  } catch (error) { next(error); }
};

export const update = async (req, res, next) => {
  try {
    const customer = await customerService.update(req.params.id, req.body);
    res.json(customer);
  } catch (error) { next(error); }
};

export const remove = async (req, res, next) => {
  try {
    await customerService.remove(req.params.id);
    res.json({ message: 'Xóa khách hàng thành công' });
  } catch (error) { next(error); }
};
