import Inventory from '../models/Inventory.js';
import Product from '../models/Product.js';

/**
 * Get products where total stock across all warehouses is below minStock threshold.
 */
export const getLowStockAlerts = async () => {
  const products = await Product.find({ isActive: true });

  const alerts = [];

  for (const product of products) {
    const inventories = await Inventory.find({ productId: product._id });
    const totalQty = inventories.reduce((sum, inv) => sum + inv.quantity, 0);

    if (totalQty < product.minStock) {
      alerts.push({
        product: {
          _id: product._id,
          sku: product.sku,
          name: product.name,
          unit: product.unit,
          minStock: product.minStock,
        },
        currentStock: totalQty,
        deficit: product.minStock - totalQty,
        warehouses: inventories.map(inv => ({
          warehouseId: inv.warehouseId,
          quantity: inv.quantity,
        })),
      });
    }
  }

  return alerts.sort((a, b) => a.deficit - b.deficit);
};
