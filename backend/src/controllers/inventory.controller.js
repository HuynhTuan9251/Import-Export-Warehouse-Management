import * as inventoryService from '../services/inventory.service.js';

export const getInventory = async (req, res, next) => {
  try {
    const result = await inventoryService.getInventory(req.query);
    res.json(result);
  } catch (error) { next(error); }
};

export const getStockSummary = async (req, res, next) => {
  try {
    const result = await inventoryService.getStockSummary();
    res.json(result);
  } catch (error) { next(error); }
};
