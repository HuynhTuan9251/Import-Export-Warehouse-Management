import { useState, useEffect } from 'react';
import { getImportOrders, createImportOrder, approveImportOrder, rejectImportOrder, getSuppliers, getWarehouses, getProducts } from '../api/index.js';
import Modal from '../components/common/Modal.jsx';
import StatusBadge from '../components/common/StatusBadge.jsx';
import LoadingSpinner from '../components/common/LoadingSpinner.jsx';
import useAuthStore from '../stores/authStore.js';
import toast from 'react-hot-toast';
import { Plus, Search, ChevronLeft, ChevronRight, Check, X, FileText, Download, Trash2 } from 'lucide-react';
import dayjs from 'dayjs';

const ImportOrdersPage = () => {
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

  // Modal create
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [suppliers, setSuppliers] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState({ supplierId: '', warehouseId: '', items: [] });
  const [selectedProduct, setSelectedProduct] = useState('');
  const [qty, setQty] = useState(1);

  // Modal view
  const [viewModal, setViewModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const { data } = await getImportOrders({ search, status, page, limit: 15 });
      setOrders(data.items); setTotal(data.total); setTotalPages(data.totalPages);
    } catch (err) { toast.error('Lỗi tải dữ liệu'); } finally { setLoading(false); }
  };
  useEffect(() => { fetchData(); }, [page, search, status]);

  const loadDependencies = async () => {
    try {
      const [sRes, wRes, pRes] = await Promise.all([getSuppliers({ limit: 100 }), getWarehouses(), getProducts({ limit: 500, isActive: true })]);
      setSuppliers(sRes.data.items || []); setWarehouses(wRes.data || []); setProducts(pRes.data.items || []);
    } catch { toast.error('Lỗi tải dữ liệu phụ trợ'); }
  };

  const handleAddItem = () => {
    if (!selectedProduct || qty < 1) return;
    const p = products.find(x => x._id === selectedProduct);
    if (!p) return;

    const existing = form.items.find(x => x.productId === p._id);
    if (existing) {
      setForm({ ...form, items: form.items.map(x => x.productId === p._id ? { ...x, quantity: x.quantity + qty } : x) });
    } else {
      setForm({ ...form, items: [...form.items, { productId: p._id, product: p, quantity: qty, unitPrice: p.importPrice }] });
    }
    setSelectedProduct(''); setQty(1);
  };

  const removeItem = (id) => setForm({ ...form, items: form.items.filter(x => x.productId !== id) });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.supplierId || !form.warehouseId || form.items.length === 0) return toast.error('Vui lòng điền đủ thông tin và chọn sản phẩm');
    setSubmitting(true);
    try {
      const payload = { supplierId: form.supplierId, warehouseId: form.warehouseId, items: form.items.map(x => ({ productId: x.productId, quantity: x.quantity, unitPrice: x.unitPrice })) };
      await createImportOrder(payload);
      toast.success('Tạo phiếu nhập thành công');
      setModalOpen(false); fetchData();
    } catch (err) { toast.error(err.response?.data?.message || 'Lỗi'); } finally { setSubmitting(false); }
  };

  const handleAction = async (id, action) => {
    if (!confirm(`Bạn chắc chắn muốn ${action === 'approve' ? 'duyệt' : 'từ chối'} phiếu này?`)) return;
    try {
      if (action === 'approve') await approveImportOrder(id);
      else await rejectImportOrder(id);
      toast.success('Thao tác thành công');
      fetchData(); setViewModal(false);
    } catch (err) { toast.error(err.response?.data?.message || 'Lỗi thao tác'); }
  };

  const fmt = (v) => v?.toLocaleString('vi-VN') || '0';

  return (
    <div className="space-y-4 animate-fadeIn">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div><h1 className="text-2xl font-bold text-slate-800">Phiếu nhập kho</h1><p className="text-sm text-slate-500">{total} phiếu nhập</p></div>
        <div className="flex items-center gap-3">
          <select className="input py-2" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
            <option value="">Tất cả trạng thái</option><option value="pending">Chờ duyệt</option><option value="approved">Đã duyệt</option><option value="rejected">Từ chối</option>
          </select>
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input type="text" placeholder="Tìm mã phiếu..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} className="input pl-9 w-48" />
          </div>
          {canCreate && <button onClick={() => { loadDependencies(); setForm({ supplierId: '', warehouseId: '', items: [] }); setModalOpen(true); }} className="btn btn-primary"><Plus size={16} /> Tạo phiếu</button>}
        </div>
      </div>

      {loading ? <LoadingSpinner /> : (
        <>
          <div className="table-container bg-white">
            <table className="table">
              <thead><tr><th>Mã phiếu</th><th>Ngày tạo</th><th>Nhà cung cấp</th><th>Kho nhập</th><th>Tổng giá trị</th><th>Trạng thái</th><th>Người tạo</th><th>Thao tác</th></tr></thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o._id}>
                    <td className="font-mono text-sm font-semibold text-blue-600">{o.code}</td>
                    <td>{dayjs(o.createdAt).format('DD/MM/YYYY HH:mm')}</td>
                    <td>{o.supplierId?.name}</td>
                    <td>{o.warehouseId?.name}</td>
                    <td className="font-medium text-slate-800">{fmt(o.totalValue)} đ</td>
                    <td><StatusBadge status={o.status} /></td>
                    <td>{o.createdBy?.fullName}</td>
                    <td>
                      <div className="flex items-center gap-2">
                        <button onClick={() => { setSelectedOrder(o); setViewModal(true); }} className="btn btn-ghost btn-sm" title="Xem chi tiết"><FileText size={16} /></button>
                        {o.status === 'approved' && <a href={`/api/import-orders/${o._id}/pdf`} target="_blank" rel="noreferrer" className="btn btn-ghost btn-sm text-blue-600" title="Tải PDF"><Download size={16} /></a>}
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
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Tạo phiếu nhập kho" maxWidth="max-w-4xl">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Nhà cung cấp *</label>
              <select className="input" value={form.supplierId} onChange={(e) => setForm({ ...form, supplierId: e.target.value })} required>
                <option value="">-- Chọn nhà cung cấp --</option>
                {suppliers.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Kho nhập *</label>
              <select className="input" value={form.warehouseId} onChange={(e) => setForm({ ...form, warehouseId: e.target.value })} required>
                <option value="">-- Chọn kho --</option>
                {warehouses.map(w => <option key={w._id} value={w._id}>{w.name}</option>)}
              </select>
            </div>
          </div>

          <div className="border border-slate-200 rounded-xl p-4 bg-slate-50">
            <label className="label mb-3">Thêm sản phẩm</label>
            <div className="flex gap-2 mb-4">
              <select className="input flex-1" value={selectedProduct} onChange={(e) => setSelectedProduct(e.target.value)}>
                <option value="">-- Chọn sản phẩm --</option>
                {products.map(p => <option key={p._id} value={p._id}>[{p.sku}] {p.name} - {fmt(p.importPrice)}đ</option>)}
              </select>
              <input type="number" min="1" className="input w-24" value={qty} onChange={(e) => setQty(Number(e.target.value))} placeholder="SL" />
              <button type="button" onClick={handleAddItem} className="btn btn-secondary shrink-0"><Plus size={16} /> Thêm</button>
            </div>

            {form.items.length > 0 && (
              <table className="table bg-white">
                <thead><tr><th>SKU</th><th>Sản phẩm</th><th>SL</th><th>Đơn giá</th><th>Thành tiền</th><th></th></tr></thead>
                <tbody>
                  {form.items.map((item) => (
                    <tr key={item.productId}>
                      <td className="font-mono text-xs">{item.product.sku}</td>
                      <td>{item.product.name}</td>
                      <td>
                        <input type="number" min="1" className="input py-1 px-2 w-20 text-sm" value={item.quantity} onChange={(e) => {
                          const val = Number(e.target.value);
                          setForm({ ...form, items: form.items.map(x => x.productId === item.productId ? { ...x, quantity: val } : x) });
                        }} />
                      </td>
                      <td>{fmt(item.unitPrice)}</td>
                      <td className="font-medium text-blue-600">{fmt(item.quantity * item.unitPrice)}</td>
                      <td><button type="button" onClick={() => removeItem(item.productId)} className="text-red-500 hover:bg-red-50 p-1 rounded"><Trash2 size={16} /></button></td>
                    </tr>
                  ))}
                  <tr className="bg-slate-50 font-bold"><td colSpan="4" className="text-right">TỔNG CỘNG:</td><td colSpan="2" className="text-blue-600">{fmt(form.items.reduce((s, i) => s + i.quantity * i.unitPrice, 0))} đ</td></tr>
                </tbody>
              </table>
            )}
          </div>

          <div className="flex gap-3 pt-2">
            <button type="submit" disabled={submitting || form.items.length === 0} className="btn btn-primary flex-1">{submitting ? 'Đang tạo...' : 'Tạo phiếu nhập'}</button>
            <button type="button" onClick={() => setModalOpen(false)} className="btn btn-secondary">Hủy</button>
          </div>
        </form>
      </Modal>

      {/* Modal View */}
      <Modal isOpen={viewModal} onClose={() => setViewModal(false)} title={`Chi tiết phiếu nhập: ${selectedOrder?.code}`} maxWidth="max-w-4xl">
        {selectedOrder && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-x-12 gap-y-4 text-sm bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div><p className="text-slate-500 mb-1">Trạng thái:</p><StatusBadge status={selectedOrder.status} /></div>
              <div><p className="text-slate-500 mb-1">Ngày tạo:</p><p className="font-medium text-slate-800">{dayjs(selectedOrder.createdAt).format('DD/MM/YYYY HH:mm')}</p></div>
              <div><p className="text-slate-500 mb-1">Nhà cung cấp:</p><p className="font-medium text-slate-800">{selectedOrder.supplierId?.name}</p></div>
              <div><p className="text-slate-500 mb-1">Kho nhập:</p><p className="font-medium text-slate-800">{selectedOrder.warehouseId?.name}</p></div>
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
                  <tr className="bg-slate-50 font-bold"><td colSpan="5" className="text-right">TỔNG CỘNG:</td><td className="text-blue-600 text-lg">{fmt(selectedOrder.totalValue)} đ</td></tr>
                </tbody>
              </table>
            </div>

            {selectedOrder.status === 'pending' && canApprove && (
              <div className="flex gap-3 pt-4 border-t border-slate-200">
                <button onClick={() => handleAction(selectedOrder._id, 'approve')} className="btn btn-success flex-1"><Check size={18} /> Duyệt phiếu nhập</button>
                <button onClick={() => handleAction(selectedOrder._id, 'reject')} className="btn btn-danger flex-1"><X size={18} /> Từ chối</button>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default ImportOrdersPage;
