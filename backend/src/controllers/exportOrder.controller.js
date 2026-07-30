import * as exportOrderService from '../services/exportOrder.service.js';
import * as pdfService from '../services/pdf.service.js';

export const getAll = async (req, res, next) => {
  try {
    const result = await exportOrderService.getAll(req.query);
    res.json(result);
  } catch (error) { next(error); }
};

export const getById = async (req, res, next) => {
  try {
    const order = await exportOrderService.getById(req.params.id);
    res.json(order);
  } catch (error) { next(error); }
};

export const create = async (req, res, next) => {
  try {
    const order = await exportOrderService.create(req.body, req.user._id);
    res.status(201).json(order);
  } catch (error) { next(error); }
};

export const approve = async (req, res, next) => {
  try {
    const order = await exportOrderService.approve(req.params.id, req.user._id);
    res.json(order);
  } catch (error) { next(error); }
};

export const reject = async (req, res, next) => {
  try {
    const order = await exportOrderService.reject(req.params.id, req.user._id);
    res.json(order);
  } catch (error) { next(error); }
};

export const exportPDF = async (req, res, next) => {
  try {
    const doc = await pdfService.generateExportPDF(req.params.id);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=phieu-xuat-${req.params.id}.pdf`);
    doc.pipe(res);
  } catch (error) { next(error); }
};
