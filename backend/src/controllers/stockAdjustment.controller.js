import * as stockAdjustmentService from '../services/stockAdjustment.service.js';

export const getAll = async (req, res, next) => {
  try {
    const result = await stockAdjustmentService.getAll(req.query);
    res.json(result);
  } catch (error) { next(error); }
};

export const create = async (req, res, next) => {
  try {
    const result = await stockAdjustmentService.create(req.body, req.user._id);
    res.status(201).json(result);
  } catch (error) { next(error); }
};

export const approve = async (req, res, next) => {
  try {
    const result = await stockAdjustmentService.approve(req.params.id, req.user._id);
    res.json(result);
  } catch (error) { next(error); }
};
