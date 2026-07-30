import ImportOrder from '../models/ImportOrder.js';
import ExportOrder from '../models/ExportOrder.js';
import Product from '../models/Product.js';
import Inventory from '../models/Inventory.js';
import ExcelJS from 'exceljs';

/**
 * Get import/export statistics for a time period.
 */
export const getStats = async (query = {}) => {
  const { from, to } = query;
  const dateFilter = {};
  if (from) dateFilter.$gte = new Date(from);
  if (to) dateFilter.$lte = new Date(to);

  const importFilter = { status: 'approved' };
  const exportFilter = { status: 'approved' };
  if (from || to) {
    importFilter.approvedAt = dateFilter;
    exportFilter.approvedAt = dateFilter;
  }

  const [importOrders, exportOrders, totalProducts, inventoryData] = await Promise.all([
    ImportOrder.find(importFilter),
    ExportOrder.find(exportFilter),
    Product.countDocuments({ isActive: true }),
    Inventory.find(),
  ]);

  const totalImportValue = importOrders.reduce((sum, o) => sum + o.totalValue, 0);
  const totalExportValue = exportOrders.reduce((sum, o) => sum + o.totalValue, 0);
  const totalInventoryValue = 0; // Can calculate with product prices if needed

  return {
    totalProducts,
    totalImportOrders: importOrders.length,
    totalExportOrders: exportOrders.length,
    totalImportValue,
    totalExportValue,
    profit: totalExportValue - totalImportValue,
    totalInventoryItems: inventoryData.reduce((sum, inv) => sum + inv.quantity, 0),
  };
};

/**
 * Get top products by turnover (import + export quantity).
 */
export const getTopProducts = async (query = {}) => {
  const { from, to, limit = 10 } = query;
  const dateFilter = {};
  if (from) dateFilter.$gte = new Date(from);
  if (to) dateFilter.$lte = new Date(to);

  const matchStage = { status: 'approved' };
  if (from || to) matchStage.approvedAt = dateFilter;

  // Aggregate from import orders
  const importAgg = await ImportOrder.aggregate([
    { $match: matchStage },
    { $unwind: '$items' },
    {
      $group: {
        _id: '$items.productId',
        importQty: { $sum: '$items.quantity' },
        importValue: { $sum: { $multiply: ['$items.quantity', '$items.unitPrice'] } },
      },
    },
  ]);

  // Aggregate from export orders
  const exportAgg = await ExportOrder.aggregate([
    { $match: matchStage },
    { $unwind: '$items' },
    {
      $group: {
        _id: '$items.productId',
        exportQty: { $sum: '$items.quantity' },
        exportValue: { $sum: { $multiply: ['$items.quantity', '$items.unitPrice'] } },
      },
    },
  ]);

  // Merge results
  const productMap = {};
  for (const item of importAgg) {
    const id = item._id.toString();
    productMap[id] = { importQty: item.importQty, importValue: item.importValue, exportQty: 0, exportValue: 0 };
  }
  for (const item of exportAgg) {
    const id = item._id.toString();
    if (!productMap[id]) productMap[id] = { importQty: 0, importValue: 0 };
    productMap[id].exportQty = item.exportQty;
    productMap[id].exportValue = item.exportValue;
  }

  // Get product details
  const productIds = Object.keys(productMap);
  const products = await Product.find({ _id: { $in: productIds } });

  const result = products.map(p => ({
    product: { _id: p._id, sku: p.sku, name: p.name, unit: p.unit },
    ...productMap[p._id.toString()],
    totalTurnover: (productMap[p._id.toString()].importQty || 0) + (productMap[p._id.toString()].exportQty || 0),
  }));

  return result.sort((a, b) => b.totalTurnover - a.totalTurnover).slice(0, parseInt(limit));
};

/**
 * Generate Excel report for import/export data.
 */
export const generateExcel = async (query = {}) => {
  const stats = await getStats(query);
  const topProducts = await getTopProducts(query);

  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'Warehouse Management System';
  workbook.created = new Date();

  // Summary sheet
  const summarySheet = workbook.addWorksheet('Tổng quan');
  summarySheet.columns = [
    { header: 'Chỉ tiêu', key: 'metric', width: 30 },
    { header: 'Giá trị', key: 'value', width: 25 },
  ];
  summarySheet.getRow(1).font = { bold: true };
  summarySheet.addRow({ metric: 'Tổng sản phẩm', value: stats.totalProducts });
  summarySheet.addRow({ metric: 'Số phiếu nhập (đã duyệt)', value: stats.totalImportOrders });
  summarySheet.addRow({ metric: 'Số phiếu xuất (đã duyệt)', value: stats.totalExportOrders });
  summarySheet.addRow({ metric: 'Tổng giá trị nhập', value: stats.totalImportValue });
  summarySheet.addRow({ metric: 'Tổng giá trị xuất', value: stats.totalExportValue });
  summarySheet.addRow({ metric: 'Lợi nhuận', value: stats.profit });

  // Top products sheet
  const topSheet = workbook.addWorksheet('Top sản phẩm');
  topSheet.columns = [
    { header: 'Mã SKU', key: 'sku', width: 15 },
    { header: 'Tên sản phẩm', key: 'name', width: 30 },
    { header: 'SL Nhập', key: 'importQty', width: 12 },
    { header: 'Giá trị nhập', key: 'importValue', width: 18 },
    { header: 'SL Xuất', key: 'exportQty', width: 12 },
    { header: 'Giá trị xuất', key: 'exportValue', width: 18 },
    { header: 'Tổng luân chuyển', key: 'totalTurnover', width: 18 },
  ];
  topSheet.getRow(1).font = { bold: true };

  for (const item of topProducts) {
    topSheet.addRow({
      sku: item.product.sku,
      name: item.product.name,
      importQty: item.importQty,
      importValue: item.importValue,
      exportQty: item.exportQty,
      exportValue: item.exportValue,
      totalTurnover: item.totalTurnover,
    });
  }

  return workbook;
};
