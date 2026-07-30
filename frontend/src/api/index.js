import api from './axios.js';

export const login = (data) => api.post('/auth/login', data);
export const register = (data) => api.post('/auth/register', data);
export const getProfile = () => api.get('/auth/profile');

export const getProducts = (params) => api.get('/products', { params });
export const getProductById = (id) => api.get(`/products/${id}`);
export const createProduct = (data) => api.post('/products', data);
export const updateProduct = (id, data) => api.put(`/products/${id}`, data);
export const deleteProduct = (id) => api.delete(`/products/${id}`);
export const getCategories = () => api.get('/products/categories');

export const getWarehouses = () => api.get('/warehouses');
export const createWarehouse = (data) => api.post('/warehouses', data);
export const updateWarehouse = (id, data) => api.put(`/warehouses/${id}`, data);
export const deleteWarehouse = (id) => api.delete(`/warehouses/${id}`);

export const getSuppliers = (params) => api.get('/suppliers', { params });
export const createSupplier = (data) => api.post('/suppliers', data);
export const updateSupplier = (id, data) => api.put(`/suppliers/${id}`, data);
export const deleteSupplier = (id) => api.delete(`/suppliers/${id}`);

export const getCustomers = (params) => api.get('/customers', { params });
export const createCustomer = (data) => api.post('/customers', data);
export const updateCustomer = (id, data) => api.put(`/customers/${id}`, data);
export const deleteCustomer = (id) => api.delete(`/customers/${id}`);

export const getImportOrders = (params) => api.get('/import-orders', { params });
export const getImportOrderById = (id) => api.get(`/import-orders/${id}`);
export const createImportOrder = (data) => api.post('/import-orders', data);
export const approveImportOrder = (id) => api.patch(`/import-orders/${id}/approve`);
export const rejectImportOrder = (id) => api.patch(`/import-orders/${id}/reject`);

export const getExportOrders = (params) => api.get('/export-orders', { params });
export const getExportOrderById = (id) => api.get(`/export-orders/${id}`);
export const createExportOrder = (data) => api.post('/export-orders', data);
export const approveExportOrder = (id) => api.patch(`/export-orders/${id}/approve`);
export const rejectExportOrder = (id) => api.patch(`/export-orders/${id}/reject`);

export const getInventory = (params) => api.get('/inventory', { params });
export const getStockSummary = () => api.get('/inventory/summary');

export const getStockAdjustments = (params) => api.get('/stock-adjustments', { params });
export const createStockAdjustment = (data) => api.post('/stock-adjustments', data);
export const approveStockAdjustment = (id) => api.patch(`/stock-adjustments/${id}/approve`);

export const getStats = (params) => api.get('/reports/stats', { params });
export const getTopProducts = (params) => api.get('/reports/top-products', { params });
export const exportExcel = (params) => api.get('/reports/export-excel', { params, responseType: 'blob' });

export const getLowStockAlerts = () => api.get('/alerts/low-stock');
