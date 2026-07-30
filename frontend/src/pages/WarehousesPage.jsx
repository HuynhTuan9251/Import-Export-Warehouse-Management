import { useState, useEffect } from 'react';
import { getWarehouses, createWarehouse, updateWarehouse, deleteWarehouse } from '../api/index.js';
import Modal from '../components/common/Modal.jsx';
import LoadingSpinner from '../components/common/LoadingSpinner.jsx';
import useAuthStore from '../stores/authStore.js';
import toast from 'react-hot-toast';
import { Plus, Pencil, Trash2, MapPin } from 'lucide-react';

const WarehousesPage = () => {
  const { user } = useAuthStore();
  const canEdit = ['admin', 'warehouse_staff'].includes(user?.role);
  const [warehouses, setWarehouses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', location: '' });
  const [submitting, setSubmitting] = useState(false);

  const fetchData = async () => {
    try { const { data } = await getWarehouses(); setWarehouses(data); } catch { toast.error('Lỗi tải dữ liệu'); } finally { setLoading(false); }
  };
  useEffect(() => { fetchData(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault(); setSubmitting(true);
    try {
      if (editing) { await updateWarehouse(editing._id, form); toast.success('Cập nhật thành công'); }
      else { await createWarehouse(form); toast.success('Tạo kho thành công'); }
      setModalOpen(false); fetchData();
    } catch (err) { toast.error(err.response?.data?.message || 'Lỗi'); } finally { setSubmitting(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Xóa kho này?')) return;
    try { await deleteWarehouse(id); toast.success('Xóa thành công'); fetchData(); } catch (err) { toast.error(err.response?.data?.message || 'Lỗi'); }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-4 animate-fadeIn">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Quản lý kho hàng</h1>
          <p className="text-sm text-slate-500">{warehouses.length} kho</p>
        </div>
        {canEdit && <button onClick={() => { setEditing(null); setForm({ name: '', location: '' }); setModalOpen(true); }} className="btn btn-primary"><Plus size={16} /> Thêm kho</button>}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {warehouses.map((w) => (
          <div key={w._id} className="card p-5">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-bold text-slate-800 text-lg">{w.name}</h3>
                <p className="text-sm text-slate-500 flex items-center gap-1 mt-1"><MapPin size={14} /> {w.location || 'Chưa cập nhật'}</p>
              </div>
              {canEdit && (
                <div className="flex gap-1">
                  <button onClick={() => { setEditing(w); setForm({ name: w.name, location: w.location }); setModalOpen(true); }} className="btn btn-ghost btn-sm"><Pencil size={14} /></button>
                  {user?.role === 'admin' && <button onClick={() => handleDelete(w._id)} className="btn btn-ghost btn-sm text-red-500"><Trash2 size={14} /></button>}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Sửa kho' : 'Thêm kho'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div><label className="label">Tên kho *</label><input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></div>
          <div><label className="label">Địa điểm</label><input className="input" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} /></div>
          <div className="flex gap-3 pt-2">
            <button type="submit" disabled={submitting} className="btn btn-primary flex-1">{submitting ? 'Đang xử lý...' : editing ? 'Cập nhật' : 'Tạo mới'}</button>
            <button type="button" onClick={() => setModalOpen(false)} className="btn btn-secondary">Hủy</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default WarehousesPage;
