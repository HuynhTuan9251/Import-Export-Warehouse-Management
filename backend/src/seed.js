import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import connectDB from './config/db.js';
import User from './models/User.js';
import Product from './models/Product.js';
import Warehouse from './models/Warehouse.js';
import Inventory from './models/Inventory.js';
import Supplier from './models/Supplier.js';
import Customer from './models/Customer.js';

const seed = async () => {
  try {
    await connectDB();
    console.log('🗑️  Clearing existing data...');

    await Promise.all([
      User.deleteMany({}),
      Product.deleteMany({}),
      Warehouse.deleteMany({}),
      Inventory.deleteMany({}),
      Supplier.deleteMany({}),
      Customer.deleteMany({}),
    ]);

    // ─── USERS ───
    console.log('👤 Creating users...');
    const passwordHash = await bcrypt.hash('123456', 10);

    const users = await User.insertMany([
      { username: 'admin', passwordHash, fullName: 'Nguyễn Văn Admin', role: 'admin' },
      { username: 'staff', passwordHash, fullName: 'Trần Thị Nhân Viên', role: 'warehouse_staff' },
      { username: 'accountant', passwordHash, fullName: 'Lê Văn Kế Toán', role: 'accountant' },
    ]);

    // ─── WAREHOUSES ───
    console.log('🏭 Creating warehouses...');
    const warehouses = await Warehouse.insertMany([
      { name: 'Kho Trung Tâm', location: 'Quận 1, TP.HCM' },
      { name: 'Kho Bình Dương', location: 'TX Dĩ An, Bình Dương' },
    ]);

    // ─── PRODUCTS ───
    console.log('📦 Creating products...');
    const products = await Product.insertMany([
      { sku: 'LAP-001', name: 'Laptop Dell Inspiron 15', category: 'Điện tử', unit: 'Cái', minStock: 5, importPrice: 12000000, exportPrice: 15000000 },
      { sku: 'LAP-002', name: 'Laptop HP Pavilion 14', category: 'Điện tử', unit: 'Cái', minStock: 5, importPrice: 11000000, exportPrice: 14000000 },
      { sku: 'PHN-001', name: 'iPhone 15 Pro Max', category: 'Điện thoại', unit: 'Cái', minStock: 10, importPrice: 25000000, exportPrice: 30000000 },
      { sku: 'PHN-002', name: 'Samsung Galaxy S24', category: 'Điện thoại', unit: 'Cái', minStock: 10, importPrice: 18000000, exportPrice: 22000000 },
      { sku: 'TAB-001', name: 'iPad Air M2', category: 'Máy tính bảng', unit: 'Cái', minStock: 8, importPrice: 15000000, exportPrice: 18000000 },
      { sku: 'MOU-001', name: 'Chuột Logitech MX Master 3', category: 'Phụ kiện', unit: 'Cái', minStock: 20, importPrice: 1500000, exportPrice: 2200000 },
      { sku: 'KBD-001', name: 'Bàn phím cơ Keychron K2', category: 'Phụ kiện', unit: 'Cái', minStock: 15, importPrice: 2000000, exportPrice: 2800000 },
      { sku: 'MON-001', name: 'Màn hình LG 27 inch 4K', category: 'Màn hình', unit: 'Cái', minStock: 5, importPrice: 7000000, exportPrice: 9500000 },
      { sku: 'CAB-001', name: 'Cáp USB-C 1m', category: 'Phụ kiện', unit: 'Sợi', minStock: 50, importPrice: 50000, exportPrice: 120000 },
      { sku: 'CHG-001', name: 'Sạc nhanh 65W GaN', category: 'Phụ kiện', unit: 'Cái', minStock: 30, importPrice: 300000, exportPrice: 500000 },
      { sku: 'HDP-001', name: 'Tai nghe Sony WH-1000XM5', category: 'Âm thanh', unit: 'Cái', minStock: 8, importPrice: 6000000, exportPrice: 8000000 },
      { sku: 'SPK-001', name: 'Loa JBL Charge 5', category: 'Âm thanh', unit: 'Cái', minStock: 10, importPrice: 2500000, exportPrice: 3500000 },
    ]);

    // ─── INVENTORY ───
    console.log('📊 Creating inventory...');
    const inventoryData = [];
    for (const product of products) {
      for (const warehouse of warehouses) {
        // Some products have low stock to trigger alerts
        const qty = product.sku.startsWith('CAB') || product.sku.startsWith('CHG')
          ? Math.floor(Math.random() * 20) + 5  // Low stock for cables/chargers
          : Math.floor(Math.random() * 30) + 10;
        inventoryData.push({
          productId: product._id,
          warehouseId: warehouse._id,
          quantity: qty,
        });
      }
    }
    await Inventory.insertMany(inventoryData);

    // ─── SUPPLIERS ───
    console.log('🏢 Creating suppliers...');
    await Supplier.insertMany([
      { name: 'Công ty TNHH TechVN', contact: 'Nguyễn Minh', phone: '0901234567', email: 'minh@techvn.com', address: '123 Nguyễn Huệ, Q1, HCM' },
      { name: 'Công ty CP ElectroMax', contact: 'Trần Hải', phone: '0912345678', email: 'hai@electromax.vn', address: '456 Lê Lợi, Q3, HCM' },
      { name: 'Apple Vietnam Official', contact: 'Phạm Linh', phone: '0923456789', email: 'linh@apple.vn', address: '789 Đồng Khởi, Q1, HCM' },
    ]);

    // ─── CUSTOMERS ───
    console.log('👥 Creating customers...');
    await Customer.insertMany([
      { name: 'Cửa hàng Digital World', contact: 'Lê Hoàng', phone: '0934567890', email: 'hoang@digitalworld.vn', address: '321 CMT8, Q10, HCM' },
      { name: 'Công ty TNHH SmartBuy', contact: 'Võ Anh', phone: '0945678901', email: 'anh@smartbuy.vn', address: '654 Hai Bà Trưng, Q1, HCM' },
      { name: 'Siêu thị điện máy GoodPrice', contact: 'Đặng Tùng', phone: '0956789012', email: 'tung@goodprice.vn', address: '987 Phạm Văn Đồng, Thủ Đức, HCM' },
    ]);

    console.log('\n✅ Seed completed successfully!');
    console.log('─────────────────────────────────');
    console.log('📋 Test accounts:');
    console.log('   Admin:      admin / 123456');
    console.log('   Staff:      staff / 123456');
    console.log('   Accountant: accountant / 123456');
    console.log('─────────────────────────────────');
    console.log(`   ${products.length} products`);
    console.log(`   ${warehouses.length} warehouses`);
    console.log(`   ${inventoryData.length} inventory records`);
    console.log('   3 suppliers, 3 customers');
    console.log('─────────────────────────────────\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seed error:', error);
    process.exit(1);
  }
};

seed();
