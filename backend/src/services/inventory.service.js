import Inventory from '../models/Inventory.js';

/**
 * Get inventory with optional filters by warehouse and/or product.
 */
export const getInventory = async (query = {}) => {
  const { warehouseId, productId, page = 1, limit = 50 } = query;
  const filter = {};
  if (warehouseId) filter.warehouseId = warehouseId;
  if (productId) filter.productId = productId;

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const [items, total] = await Promise.all([
    Inventory.find(filter)
      .populate('productId', 'name sku unit minStock importPrice exportPrice category')
      .populate('warehouseId', 'name location')
      .sort({ lastUpdated: -1 })
      .skip(skip)
      .limit(parseInt(limit)),
    Inventory.countDocuments(filter),
  ]);

  return { items, total, page: parseInt(page), totalPages: Math.ceil(total / parseInt(limit)) };
};

/**
 * Get total stock summary grouped by product across all warehouses.
 */
export const getStockSummary = async () => {
  const result = await Inventory.aggregate([
    {
      $group: {
        _id: '$productId',
        totalQuantity: { $sum: '$quantity' },
        warehouseCount: { $addToSet: '$warehouseId' },
      },
    },
    {
      $lookup: {
        from: 'products',
        localField: '_id',
        foreignField: '_id',
        as: 'product',
      },
    },
    { $unwind: '$product' },
    {
      $project: {
        productId: '$_id',
        productName: '$product.name',
        sku: '$product.sku',
        unit: '$product.unit',
        minStock: '$product.minStock',
        totalQuantity: 1,
        warehouseCount: { $size: '$warehouseCount' },
      },
    },
    { $sort: { productName: 1 } },
  ]);

  return result;
};
