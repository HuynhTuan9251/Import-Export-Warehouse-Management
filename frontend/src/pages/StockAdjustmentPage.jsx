import { useState, useEffect } from 'react';
import { getStockAdjustments, createStockAdjustment, approveStockAdjustment, getWarehouses, getInventory } from '../api/index.js';
import Modal from '../components/common/Modal.jsx';
import StatusBadge from '../components/common/StatusBadge.jsx';
import LoadingSpinner from '../components/common/LoadingSpinner.jsx';
import useAuthStore from '../stores/authStore.js';
import toast from 'react-hot-toast';
import { Plus, Check, ChevronLeft, ChevronRight } from 'lucide-react';
import dayjs from 'dayjs';

const StockAdjustmentPage = () => {
  const { user } = useAuthStore();
  const canCreate = ['admin', 'warehouse_staff'].includes(user?.role);
  const canApprove = user?.role === 'admin';
  const [adjustments, setAdjustments] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  // Modal create
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [warehouses, setWarehouses] = useState([]);
  const [availableStock, setAvailableStock] = useState([]);
  const [form, setForm] = useState({ warehouseId: '', productId: '', actualQty: 0, reason: '' });
  const [systemQty, setSystemQty] = useState(0);

  const fetchData = async () => {
    setLoading(true);
    try {
      const { data } = await getStockAdjustments({ page, limit: 15 });
      setAdjustments(data.items); setTotal(data.total); setTotalPages(data.totalPages);
    } catch (err) { toast.error('Lỗi tải dữ liệu'); } finally { setLoading(false); }
  };
  useEffect(() => { fetchData(); }, [page]);

  const loadDependencies = async () => {
    try {
      const { data } = await getWarehouses();
      setWarehouses(data || []);
    } catch { toast.error('Lỗi tải danh sách kho'); }
  };

  const handleWarehouseChange = async (wid) => {
    setForm({ ...form, warehouseId: wid, productId: '', actualQty: 0 });
    setSystemQty(0);
    if (!wid) { setAvailableStock([]); return; }
    try {
      const { data } = await getInventory({ warehouseId: wid, limit: 500 });
      setAvailableStock(data.items || []);
    } catch { toast.error('Lỗi tải tồn kho'); }
  };

  const handleProductChange = (pid) => {
    const stock = availableStock.find(x => x.productId._id === pid);
    const qty = stock ? stock.quantity : 0;
    setSystemQty(qty);
    setForm({ ...form, productId: pid, actualQty: qty });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.warehouseId || !form.productId) return toast.error('Vui lòng chọn kho và sản phẩm');
    setSubmitting(true);
    try {
      await createStockAdjustment(form);
      toast.success('Tạo phiếu kiểm kê thành công');
      setModalOpen(false); fetchData();
    } catch (err) { toast.error(err.response?.data?.message || 'Lỗi'); } finally { setSubmitting(false); }
  };

  const handleApprove = async (id) => {
    if (!confirm('Bạn chắc chắn muốn duyệt phiếu điều chỉnh này? Tồn kho hệ thống sẽ bị thay đổi.')) return;
    try {
      await approveStockAdjustment(id);
      toast.success('Duyệt thành công');
      fetchData();
    } catch (err) { toast.error(err.response?.data?.message || 'Lỗi'); }
  };

  const diff = form.actualQty - systemQty;

  return (
    <div className="space-y-4 animate-fadeIn">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Kiểm kê tồn kho</h1>
          <p className="text-sm text-slate-500">{total} phiếu kiểm kê</p>
        </div>
        {canCreate && (
          <button onClick={() => { loadDependencies(); setForm({ warehouseId: '', productId: '', actualQty: 0, reason: '' }); setAvailableStock([]); setModalOpen(true); }} className="btn btn-primary">
            <Plus size={16} /> Tạo phiếu kiểm kê
          </button>
        )}
      </div>

      {loading ? <LoadingSpinner /> : (
        <>
          <div className="table-container bg-white">
            <table className="table">
              <thead>
                <tr>
                  <th>Ngày tạo</th>
                  <th>Kho</th>
                  <th>Sản phẩm</th>
                  <th>Tồn hệ thống</th>
                  <th>Tồn thực tế</th>
                  <th>Chênh lệch</th>
                  <th>Trạng thái</th>
                  <th>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {adjustments.map((a) => (
                  <tr key={a._id}>
                    <td>{dayjs(a.createdAt).format('DD/MM/YYYY HH:mm')}</td>
                    <td>{a.warehouseId?.name}</td>
                    <td><span className="font-mono text-xs text-slate-500 mr-2">[{a.productId?.sku}]</span>{a.productId?.name}</td>
                    <td className="text-center bg-slate-50">{a.systemQty}</td>
                    <td className="text-center font-bold text-blue-600">{a.actualQty}</td>
                    <td className={`text-center font-bold ${a.difference > 0 ? 'text-emerald-500' : a.difference < 0 ? 'text-red-500' : 'text-slate-400'}`}>
                      {a.difference > 0 ? `+${a.difference}` : a.difference}
                    </td>
                    <td><StatusBadge status={a.status} /></td>
                    <td>
                      {a.status === 'pending' && canApprove && (
                        <button onClick={() => handleApprove(a._id)} className="btn btn-success btn-sm"><Check size={14} /> Duyệt</button>
                      )}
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

      {/* Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Tạo phiếu kiểm kê">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Kho kiểm kê *</label>
            <select className="input" value={form.warehouseId} onChange={(e) => handleWarehouseChange(e.target.value)} required>
              <option value="">-- Chọn kho --</option>
              {warehouses.map(w => <option key={w._id} value={w._id}>{w.name}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Sản phẩm *</label>
            <select className="input" value={form.productId} onChange={(e) => handleProductChange(e.target.value)} required disabled={!form.warehouseId}>
              <option value="">-- Chọn sản phẩm --</option>
              {availableStock.map(s => <option key={s.productId._id} value={s.productId._id}>[{s.productId.sku}] {s.productId.name}</option>)}
            </select>
          </div>
          
          <div className="grid grid-cols-3 gap-4">
            <div className="col-span-1 bg-slate-50 p-3 rounded-lg border border-slate-200">
              <label className="label text-slate-500">Hệ thống ghi nhận</label>
              <div className="text-2xl font-bold text-slate-800">{systemQty}</div>
            </div>
            <div className="col-span-1 border-2 border-blue-200 p-3 rounded-lg bg-blue-50">
              <label className="label text-blue-800">Thực tế đếm được *</label>
              <input type="number" min="0" className="input w-full font-bold text-lg" value={form.actualQty} onChange={(e) => setForm({ ...form, actualQty: Number(e.target.value) })} required disabled={!form.productId} />
            </div>
            <div className={`col-span-1 p-3 rounded-lg border ${diff > 0 ? 'bg-emerald-50 border-emerald-200' : diff < 0 ? 'bg-red-50 border-red-200' : 'bg-slate-50 border-slate-200'}`}>
              <label className="label opacity-70">Chênh lệch</label>
              <div className={`text-2xl font-bold ${diff > 0 ? 'text-emerald-600' : diff < 0 ? 'text-red-600' : 'text-slate-400'}`}>
                {diff > 0 ? `+${diff}` : diff}
              </div>
            </div>
          </div>

          <div>
            <label className="label">Lý do chênh lệch (nếu có)</label>
            <textarea className="input" rows="2" value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} placeholder="Hư hỏng, mất mát, nhập nhầm..."></textarea>
          </div>

          <div className="flex gap-3 pt-4">
            <button type="submit" disabled={submitting || !form.productId} className="btn btn-primary flex-1">{submitting ? 'Đang tạo...' : 'Lưu phiếu'}</button>
            <button type="button" onClick={() => setModalOpen(false)} className="btn btn-secondary">Hủy</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default StockAdjustmentPage;
