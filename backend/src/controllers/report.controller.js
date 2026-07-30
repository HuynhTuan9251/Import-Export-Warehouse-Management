import * as reportService from '../services/report.service.js';

export const getStats = async (req, res, next) => {
  try {
    const result = await reportService.getStats(req.query);
    res.json(result);
  } catch (error) { next(error); }
};

export const getTopProducts = async (req, res, next) => {
  try {
    const result = await reportService.getTopProducts(req.query);
    res.json(result);
  } catch (error) { next(error); }
};

export const exportExcel = async (req, res, next) => {
  try {
    const workbook = await reportService.generateExcel(req.query);
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename=bao-cao-kho.xlsx');
    await workbook.xlsx.write(res);
    res.end();
  } catch (error) { next(error); }
};
