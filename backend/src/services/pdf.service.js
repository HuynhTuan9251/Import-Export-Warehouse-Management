import PDFDocument from 'pdfkit';
import ImportOrder from '../models/ImportOrder.js';
import ExportOrder from '../models/ExportOrder.js';

/**
 * Generate PDF for an import order.
 * Returns a readable stream.
 */
export const generateImportPDF = async (orderId) => {
  const order = await ImportOrder.findById(orderId)
    .populate('supplierId', 'name contact phone address')
    .populate('warehouseId', 'name location')
    .populate('createdBy', 'fullName')
    .populate('approvedBy', 'fullName')
    .populate('items.productId', 'name sku unit');

  if (!order) {
    throw Object.assign(new Error('Phieu nhap khong ton tai'), { statusCode: 404 });
  }

  const doc = new PDFDocument({ size: 'A4', margin: 50 });

  // Header
  doc.fontSize(20).text('PHIEU NHAP KHO', { align: 'center' });
  doc.moveDown(0.5);
  doc.fontSize(12).text(`Ma phieu: ${order.code}`, { align: 'center' });
  doc.moveDown(1);

  // Order info
  doc.fontSize(11);
  doc.text(`Ngay tao: ${order.createdAt.toLocaleDateString('vi-VN')}`);
  doc.text(`Trang thai: ${order.status === 'approved' ? 'Da duyet' : order.status === 'rejected' ? 'Tu choi' : 'Cho duyet'}`);
  doc.text(`Nha cung cap: ${order.supplierId?.name || 'N/A'}`);
  doc.text(`Kho nhap: ${order.warehouseId?.name || 'N/A'}`);
  doc.text(`Nguoi tao: ${order.createdBy?.fullName || 'N/A'}`);
  if (order.approvedBy) {
    doc.text(`Nguoi duyet: ${order.approvedBy?.fullName || 'N/A'}`);
    doc.text(`Ngay duyet: ${order.approvedAt?.toLocaleDateString('vi-VN') || 'N/A'}`);
  }
  doc.moveDown(1);

  // Items table
  doc.fontSize(12).text('CHI TIET HANG HOA', { underline: true });
  doc.moveDown(0.5);

  // Table header
  const tableTop = doc.y;
  const col1 = 50, col2 = 80, col3 = 250, col4 = 340, col5 = 400, col6 = 470;

  doc.fontSize(10).font('Helvetica-Bold');
  doc.text('STT', col1, tableTop);
  doc.text('Ma SKU', col2, tableTop);
  doc.text('Ten san pham', col3, tableTop, { width: 80 });
  doc.text('SL', col4, tableTop);
  doc.text('Don gia', col5, tableTop);
  doc.text('Thanh tien', col6, tableTop);
  doc.moveDown(0.5);

  // Draw header line
  doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke();
  doc.moveDown(0.3);

  // Table rows
  doc.font('Helvetica');
  order.items.forEach((item, index) => {
    const y = doc.y;
    const product = item.productId;
    const total = item.quantity * item.unitPrice;

    doc.text(`${index + 1}`, col1, y);
    doc.text(product?.sku || '', col2, y);
    doc.text(product?.name || '', col3, y, { width: 80 });
    doc.text(`${item.quantity}`, col4, y);
    doc.text(item.unitPrice.toLocaleString(), col5, y);
    doc.text(total.toLocaleString(), col6, y);
    doc.moveDown(0.5);
  });

  // Total
  doc.moveDown(0.5);
  doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke();
  doc.moveDown(0.5);
  doc.font('Helvetica-Bold').fontSize(12);
  doc.text(`TONG GIA TRI: ${order.totalValue.toLocaleString()} VND`, { align: 'right' });

  // Signatures
  doc.moveDown(3);
  doc.fontSize(11).font('Helvetica');
  doc.text('Nguoi lap phieu', 100, doc.y, { width: 150, align: 'center' });
  doc.text('Nguoi duyet', 350, doc.y - 15, { width: 150, align: 'center' });

  doc.end();
  return doc;
};

/**
 * Generate PDF for an export order.
 * Returns a readable stream.
 */
export const generateExportPDF = async (orderId) => {
  const order = await ExportOrder.findById(orderId)
    .populate('customerId', 'name contact phone address')
    .populate('warehouseId', 'name location')
    .populate('createdBy', 'fullName')
    .populate('approvedBy', 'fullName')
    .populate('items.productId', 'name sku unit');

  if (!order) {
    throw Object.assign(new Error('Phieu xuat khong ton tai'), { statusCode: 404 });
  }

  const doc = new PDFDocument({ size: 'A4', margin: 50 });

  // Header
  doc.fontSize(20).text('PHIEU XUAT KHO', { align: 'center' });
  doc.moveDown(0.5);
  doc.fontSize(12).text(`Ma phieu: ${order.code}`, { align: 'center' });
  doc.moveDown(1);

  // Order info
  doc.fontSize(11);
  doc.text(`Ngay tao: ${order.createdAt.toLocaleDateString('vi-VN')}`);
  doc.text(`Trang thai: ${order.status === 'approved' ? 'Da duyet' : order.status === 'rejected' ? 'Tu choi' : 'Cho duyet'}`);
  doc.text(`Khach hang: ${order.customerId?.name || 'N/A'}`);
  doc.text(`Kho xuat: ${order.warehouseId?.name || 'N/A'}`);
  doc.text(`Nguoi tao: ${order.createdBy?.fullName || 'N/A'}`);
  if (order.approvedBy) {
    doc.text(`Nguoi duyet: ${order.approvedBy?.fullName || 'N/A'}`);
    doc.text(`Ngay duyet: ${order.approvedAt?.toLocaleDateString('vi-VN') || 'N/A'}`);
  }
  doc.moveDown(1);

  // Items table
  doc.fontSize(12).text('CHI TIET HANG HOA', { underline: true });
  doc.moveDown(0.5);

  const tableTop = doc.y;
  const col1 = 50, col2 = 80, col3 = 250, col4 = 340, col5 = 400, col6 = 470;

  doc.fontSize(10).font('Helvetica-Bold');
  doc.text('STT', col1, tableTop);
  doc.text('Ma SKU', col2, tableTop);
  doc.text('Ten san pham', col3, tableTop, { width: 80 });
  doc.text('SL', col4, tableTop);
  doc.text('Don gia', col5, tableTop);
  doc.text('Thanh tien', col6, tableTop);
  doc.moveDown(0.5);

  doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke();
  doc.moveDown(0.3);

  doc.font('Helvetica');
  order.items.forEach((item, index) => {
    const y = doc.y;
    const product = item.productId;
    const total = item.quantity * item.unitPrice;

    doc.text(`${index + 1}`, col1, y);
    doc.text(product?.sku || '', col2, y);
    doc.text(product?.name || '', col3, y, { width: 80 });
    doc.text(`${item.quantity}`, col4, y);
    doc.text(item.unitPrice.toLocaleString(), col5, y);
    doc.text(total.toLocaleString(), col6, y);
    doc.moveDown(0.5);
  });

  doc.moveDown(0.5);
  doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke();
  doc.moveDown(0.5);
  doc.font('Helvetica-Bold').fontSize(12);
  doc.text(`TONG GIA TRI: ${order.totalValue.toLocaleString()} VND`, { align: 'right' });

  doc.moveDown(3);
  doc.fontSize(11).font('Helvetica');
  doc.text('Nguoi lap phieu', 100, doc.y, { width: 150, align: 'center' });
  doc.text('Nguoi duyet', 350, doc.y - 15, { width: 150, align: 'center' });

  doc.end();
  return doc;
};
