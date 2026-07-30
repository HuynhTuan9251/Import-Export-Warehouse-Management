import * as alertService from '../services/alert.service.js';

export const getLowStockAlerts = async (req, res, next) => {
  try {
    const alerts = await alertService.getLowStockAlerts();
    res.json({ alerts, count: alerts.length });
  } catch (error) { next(error); }
};
