import { useState, useEffect } from 'react';
import { getExportOrders, createExportOrder, approveExportOrder, rejectExportOrder, getCustomers, getWarehouses, getInventory } from '../api/index.js';
import Modal from '../components/common/Modal.jsx';
import StatusBadge from '../components/common/StatusBadge.jsx';
import LoadingSpinner from '../components/common/LoadingSpinner.jsx';
import useAuthStore from '../stores/authStore.js';
import toast from 'react-hot-toast';
import { Plus, Search, ChevronLeft, ChevronRight, Check, X, FileText, Download, Trash2 } from 'lucide-react';
import dayjs from 'dayjs';

const ExportOrdersPage = () => {
  const { user } = useAuthStore();
  const canCreate = ['admin', 'warehouse_staff'].includes(user?.role);
  const canApprove = user?.role === 'admin';
  const [orders, setOrders] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [customers, setCustomers] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [availableStock, setAvailableStock] = useState([]); // List of inventory items in selected warehouse
  const [form, setForm] = useState({ customerId: '', warehouseId: '', items: [] });
  const [selectedStock, setSelectedStock] = useState('');
  const [qty, setQty] = useState(1);

  const [viewModal, setViewModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const { data } = await getExportOrders({ search, status, page, limit: 15 });
      setOrders(data.items); setTotal(data.total); setTotalPages(data.totalPages);
    } catch (err) { toast.error('Lỗi tải dữ liệu'); } finally { setLoading(false); }
  };
  useEffect(() => { fetchData(); }, [page, search, status]);

  const loadDependencies = async () => {
    try {
      const [cRes, wRes] = await Promise.all([getCustomers({ limit: 100 }), getWarehouses()]);
      setCustomers(cRes.data.items || []); setWarehouses(wRes.data || []);
    } catch { toast.error('Lỗi tải dữ liệu phụ trợ'); }
  };

  const handleWarehouseChange = async (wid) => {
    setForm({ ...form, warehouseId: wid, items: [] });
    if (!wid) { setAvailableStock([]); return; }
    try {
      const { data } = await getInventory({ warehouseId: wid, limit: 500 });
      // Only show products with qty > 0
      setAvailableStock(data.items.filter(i => i.quantity > 0) || []);
    } catch { toast.error('Lỗi tải tồn kho'); }
  };

  const handleAddItem = () => {
    if (!selectedStock || qty < 1) return;
    const stockItem = availableStock.find(x => x.productId._id === selectedStock);
    if (!stockItem) return;

    const existing = form.items.find(x => x.productId === stockItem.productId._id);
    const currentQty = existing ? existing.quantity : 0;
    if (currentQty + qty > stockItem.quantity) return toast.error(`Tồn kho không đủ. Khả dụng: ${stockItem.quantity}`);

    if (existing) {
      setForm({ ...form, items: form.items.map(x => x.productId === stockItem.productId._id ? { ...x, quantity: x.quantity + qty } : x) });
    } else {
      setForm({ ...form, items: [...form.items, { productId: stockItem.productId._id, product: stockItem.productId, quantity: qty, unitPrice: stockItem.productId.exportPrice, maxQty: stockItem.quantity }] });
    }
    setSelectedStock(''); setQty(1);
  };

  const removeItem = (id) => setForm({ ...form, items: form.items.filter(x => x.productId !== id) });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.customerId || !form.warehouseId || form.items.length === 0) return toast.error('Vui lòng điền đủ thông tin và chọn sản phẩm');
    setSubmitting(true);
    try {
      const payload = { customerId: form.customerId, warehouseId: form.warehouseId, items: form.items.map(x => ({ productId: x.productId, quantity: x.quantity, unitPrice: x.unitPrice })) };
      await createExportOrder(payload);
      toast.success('Tạo phiếu xuất thành công');
      setModalOpen(false); fetchData();
    } catch (err) { toast.error(err.response?.data?.message || 'Lỗi'); } finally { setSubmitting(false); }
  };

  const handleAction = async (id, action) => {
    if (!confirm(`Bạn chắc chắn muốn ${action === 'approve' ? 'duyệt' : 'từ chối'} phiếu này?`)) return;
    try {
      if (action === 'approve') await approveExportOrder(id);
      else await rejectExportOrder(id);
      toast.success('Thao tác thành công');
      fetchData(); setViewModal(false);
    } catch (err) { toast.error(err.response?.data?.message || 'Lỗi thao tác'); }
  };

  const fmt = (v) => v?.toLocaleString('vi-VN') || '0';

  return (
    <div className="space-y-4 animate-fadeIn">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div><h1 className="text-2xl font-bold text-slate-800">Phiếu xuất kho</h1><p className="text-sm text-slate-500">{total} phiếu xuất</p></div>
        <div className="flex items-center gap-3">
          <select className="input py-2" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
            <option value="">Tất cả trạng thái</option><option value="pending">Chờ duyệt</option><option value="approved">Đã duyệt</option><option value="rejected">Từ chối</option>
          </select>
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input type="text" placeholder="Tìm mã phiếu..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} className="input pl-9 w-48" />
          </div>
          {canCreate && <button onClick={() => { loadDependencies(); setForm({ customerId: '', warehouseId: '', items: [] }); setAvailableStock([]); setModalOpen(true); }} className="btn btn-primary"><Plus size={16} /> Tạo phiếu</button>}
        </div>
      </div>

      {loading ? <LoadingSpinner /> : (
        <>
          <div className="table-container bg-white">
            <table className="table">
              <thead><tr><th>Mã phiếu</th><th>Ngày tạo</th><th>Khách hàng</th><th>Kho xuất</th><th>Tổng giá trị</th><th>Trạng thái</th><th>Người tạo</th><th>Thao tác</th></tr></thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o._id}>
                    <td className="font-mono text-sm font-semibold text-purple-600">{o.code}</td>
                    <td>{dayjs(o.createdAt).format('DD/MM/YYYY HH:mm')}</td>
                    <td>{o.customerId?.name}</td>
                    <td>{o.warehouseId?.name}</td>
                    <td className="font-medium text-slate-800">{fmt(o.totalValue)} đ</td>
                    <td><StatusBadge status={o.status} /></td>
                    <td>{o.createdBy?.fullName}</td>
                    <td>
                      <div className="flex items-center gap-2">
                        <button onClick={() => { setSelectedOrder(o); setViewModal(true); }} className="btn btn-ghost btn-sm" title="Xem chi tiết"><FileText size={16} /></button>
                        {o.status === 'approved' && <a href={`/api/export-orders/${o._id}/pdf`} target="_blank" rel="noreferrer" className="btn btn-ghost btn-sm text-purple-600" title="Tải PDF"><Download size={16} /></a>}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="btn btn-ghost btn-sm"><ChevronLeft size={16} /></button>
              <span className="text-sm text-slate-600">Trang {page} / {totalPages}</span>
              <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="btn btn-ghost btn-sm"><ChevronRight size={16} /></button>
            </div>
          )}
        </>
      )}

      {/* Modal Create */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Tạo phiếu xuất kho" maxWidth="max-w-4xl">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Khách hàng *</label>
              <select className="input" value={form.customerId} onChange={(e) => setForm({ ...form, customerId: e.target.value })} required>
                <option value="">-- Chọn khách hàng --</option>
                {customers.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Kho xuất *</label>
              <select className="input" value={form.warehouseId} onChange={(e) => handleWarehouseChange(e.target.value)} required>
                <option value="">-- Chọn kho (phải chọn để xem tồn) --</option>
                {warehouses.map(w => <option key={w._id} value={w._id}>{w.name}</option>)}
              </select>
            </div>
          </div>

          <div className="border border-slate-200 rounded-xl p-4 bg-slate-50">
            <label className="label mb-3">Thêm sản phẩm (Chỉ hiển thị SP có tồn kho)</label>
            <div className="flex gap-2 mb-4">
              <select className="input flex-1" value={selectedStock} onChange={(e) => setSelectedStock(e.target.value)} disabled={!form.warehouseId}>
                <option value="">-- Chọn sản phẩm có sẵn --</option>
                {availableStock.map(s => <option key={s.productId._id} value={s.productId._id}>[{s.productId.sku}] {s.productId.name} (Tồn: {s.quantity} {s.productId.unit}) - Giá: {fmt(s.productId.exportPrice)}đ</option>)}
              </select>
              <input type="number" min="1" className="input w-24" value={qty} onChange={(e) => setQty(Number(e.target.value))} placeholder="SL" disabled={!form.warehouseId} />
              <button type="button" onClick={handleAddItem} className="btn btn-secondary shrink-0" disabled={!form.warehouseId}><Plus size={16} /> Thêm</button>
            </div>

            {form.items.length > 0 && (
              <table className="table bg-white">
                <thead><tr><th>SKU</th><th>Sản phẩm</th><th>SL (Tối đa)</th><th>Đơn giá</th><th>Thành tiền</th><th></th></tr></thead>
                <tbody>
                  {form.items.map((item) => (
                    <tr key={item.productId}>
                      <td className="font-mono text-xs">{item.product.sku}</td>
                      <td>{item.product.name}</td>
                      <td>
                        <input type="number" min="1" max={item.maxQty} className="input py-1 px-2 w-20 text-sm" value={item.quantity} onChange={(e) => {
                          let val = Number(e.target.value);
                          if (val > item.maxQty) val = item.maxQty;
                          setForm({ ...form, items: form.items.map(x => x.productId === item.productId ? { ...x, quantity: val } : x) });
                        }} />
                        <span className="text-xs text-slate-500 ml-2">/ {item.maxQty}</span>
                      </td>
                      <td>{fmt(item.unitPrice)}</td>
                      <td className="font-medium text-purple-600">{fmt(item.quantity * item.unitPrice)}</td>
                      <td><button type="button" onClick={() => removeItem(item.productId)} className="text-red-500 hover:bg-red-50 p-1 rounded"><Trash2 size={16} /></button></td>
                    </tr>
                  ))}
                  <tr className="bg-slate-50 font-bold"><td colSpan="4" className="text-right">TỔNG CỘNG:</td><td colSpan="2" className="text-purple-600">{fmt(form.items.reduce((s, i) => s + i.quantity * i.unitPrice, 0))} đ</td></tr>
                </tbody>
              </table>
            )}
          </div>

          <div className="flex gap-3 pt-2">
            <button type="submit" disabled={submitting || form.items.length === 0} className="btn btn-primary flex-1">{submitting ? 'Đang tạo...' : 'Tạo phiếu xuất'}</button>
            <button type="button" onClick={() => setModalOpen(false)} className="btn btn-secondary">Hủy</button>
          </div>
        </form>
      </Modal>

      {/* Modal View */}
      <Modal isOpen={viewModal} onClose={() => setViewModal(false)} title={`Chi tiết phiếu xuất: ${selectedOrder?.code}`} maxWidth="max-w-4xl">
        {selectedOrder && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-x-12 gap-y-4 text-sm bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div><p className="text-slate-500 mb-1">Trạng thái:</p><StatusBadge status={selectedOrder.status} /></div>
              <div><p className="text-slate-500 mb-1">Ngày tạo:</p><p className="font-medium text-slate-800">{dayjs(selectedOrder.createdAt).format('DD/MM/YYYY HH:mm')}</p></div>
              <div><p className="text-slate-500 mb-1">Khách hàng:</p><p className="font-medium text-slate-800">{selectedOrder.customerId?.name}</p></div>
              <div><p className="text-slate-500 mb-1">Kho xuất:</p><p className="font-medium text-slate-800">{selectedOrder.warehouseId?.name}</p></div>
              <div><p className="text-slate-500 mb-1">Người lập phiếu:</p><p className="font-medium text-slate-800">{selectedOrder.createdBy?.fullName}</p></div>
              {selectedOrder.approvedBy && <div><p className="text-slate-500 mb-1">Người duyệt:</p><p className="font-medium text-slate-800">{selectedOrder.approvedBy?.fullName} ({dayjs(selectedOrder.approvedAt).format('DD/MM/YYYY HH:mm')})</p></div>}
            </div>

            <div>
              <h3 className="font-bold text-slate-800 mb-3">Chi tiết hàng hóa</h3>
              <table className="table border">
                <thead className="bg-slate-50"><tr><th>STT</th><th>SKU</th><th>Sản phẩm</th><th>SL</th><th>Đơn giá</th><th>Thành tiền</th></tr></thead>
                <tbody>
                  {selectedOrder.items.map((item, idx) => (
                    <tr key={idx}>
                      <td className="text-center">{idx + 1}</td>
                      <td className="font-mono">{item.productId?.sku}</td>
                      <td>{item.productId?.name}</td>
                      <td>{item.quantity} {item.productId?.unit}</td>
                      <td>{fmt(item.unitPrice)}</td>
                      <td className="font-medium">{fmt(item.quantity * item.unitPrice)}</td>
                    </tr>
                  ))}
                  <tr className="bg-slate-50 font-bold"><td colSpan="5" className="text-right">TỔNG CỘNG:</td><td className="text-purple-600 text-lg">{fmt(selectedOrder.totalValue)} đ</td></tr>
                </tbody>
              </table>
            </div>

            {selectedOrder.status === 'pending' && canApprove && (
              <div className="flex gap-3 pt-4 border-t border-slate-200">
                <button onClick={() => handleAction(selectedOrder._id, 'approve')} className="btn btn-success flex-1"><Check size={18} /> Duyệt phiếu xuất</button>
                <button onClick={() => handleAction(selectedOrder._id, 'reject')} className="btn btn-danger flex-1"><X size={18} /> Từ chối</button>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default ExportOrdersPage;
