import { Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import MainLayout from './components/layouts/MainLayout.jsx';
import ProtectedRoute from './components/common/ProtectedRoute.jsx';

import LoginPage from './pages/LoginPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import ProductsPage from './pages/ProductsPage.jsx';
import WarehousesPage from './pages/WarehousesPage.jsx';
import SuppliersPage from './pages/SuppliersPage.jsx';
import CustomersPage from './pages/CustomersPage.jsx';
import ImportOrdersPage from './pages/ImportOrdersPage.jsx';
import ExportOrdersPage from './pages/ExportOrdersPage.jsx';
import InventoryPage from './pages/InventoryPage.jsx';
import StockAdjustmentPage from './pages/StockAdjustmentPage.jsx';
import ReportsPage from './pages/ReportsPage.jsx';
import AlertsPage from './pages/AlertsPage.jsx';

function App() {
  return (
    <>
      <Toaster position="top-right" />
      <Routes>
        <Route path="/login" element={<LoginPage />} />

        <Route path="/" element={<ProtectedRoute><MainLayout /></ProtectedRoute>}>
          <Route index element={<DashboardPage />} />
          <Route path="products" element={<ProductsPage />} />
          <Route path="warehouses" element={<ProtectedRoute roles={['admin', 'warehouse_staff']}><WarehousesPage /></ProtectedRoute>} />
          <Route path="suppliers" element={<ProtectedRoute roles={['admin', 'warehouse_staff']}><SuppliersPage /></ProtectedRoute>} />
          <Route path="customers" element={<ProtectedRoute roles={['admin', 'warehouse_staff']}><CustomersPage /></ProtectedRoute>} />
          
          <Route path="import-orders" element={<ImportOrdersPage />} />
          <Route path="export-orders" element={<ExportOrdersPage />} />
          
          <Route path="inventory" element={<InventoryPage />} />
          <Route path="stock-adjustments" element={<ProtectedRoute roles={['admin', 'warehouse_staff']}><StockAdjustmentPage /></ProtectedRoute>} />
          
          <Route path="reports" element={<ProtectedRoute roles={['admin', 'accountant']}><ReportsPage /></ProtectedRoute>} />
          <Route path="alerts" element={<ProtectedRoute roles={['admin', 'warehouse_staff']}><AlertsPage /></ProtectedRoute>} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

export default App;
