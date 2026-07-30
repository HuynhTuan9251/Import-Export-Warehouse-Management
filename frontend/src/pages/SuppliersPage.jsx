import { useState, useEffect } from 'react';
import { getSuppliers, createSupplier, updateSupplier, deleteSupplier } from '../api/index.js';
import Modal from '../components/common/Modal.jsx';
import LoadingSpinner from '../components/common/LoadingSpinner.jsx';
import useAuthStore from '../stores/authStore.js';
import toast from 'react-hot-toast';
import { Plus, Pencil, Trash2, Search, ChevronLeft, ChevronRight } from 'lucide-react';

const emptyForm = { name: '', contact: '', phone: '', email: '', address: '', debt: 0 };

const SuppliersPage = () => {
  const { user } = useAuthStore();
  const canEdit = ['admin', 'warehouse_staff'].includes(user?.role);
  const [suppliers, setSuppliers] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [submitting, setSubmitting] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const { data } = await getSuppliers({ search, page, limit: 15 });
      setSuppliers(data.items); setTotal(data.total); setTotalPages(data.totalPages);
    } catch (err) { toast.error('Lỗi tải dữ liệu'); } finally { setLoading(false); }
  };
  useEffect(() => { fetchData(); }, [page, search]);

  const handleSubmit = async (e) => {
    e.preventDefault(); setSubmitting(true);
    try {
      if (editing) { await updateSupplier(editing._id, form); toast.success('Cập nhật thành công'); }
      else { await createSupplier(form); toast.success('Tạo nhà cung cấp thành công'); }
      setModalOpen(false); fetchData();
    } catch (err) { toast.error(err.response?.data?.message || 'Lỗi'); } finally { setSubmitting(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Xóa nhà cung cấp này?')) return;
    try { await deleteSupplier(id); toast.success('Xóa thành công'); fetchData(); } catch (err) { toast.error(err.response?.data?.message || 'Lỗi'); }
  };

  return (
    <div className="space-y-4 animate-fadeIn">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Nhà cung cấp</h1>
          <p className="text-sm text-slate-500">{total} đối tác</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input type="text" placeholder="Tìm kiếm..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} className="input pl-9 w-60" />
          </div>
          {canEdit && <button onClick={() => { setEditing(null); setForm(emptyForm); setModalOpen(true); }} className="btn btn-primary"><Plus size={16} /> Thêm mới</button>}
        </div>
      </div>

      {loading ? <LoadingSpinner /> : (
        <>
          <div className="table-container bg-white">
            <table className="table">
              <thead>
                <tr>
                  <th>Tên nhà cung cấp</th>
                  <th>Người liên hệ</th>
                  <th>Điện thoại</th>
                  <th>Email</th>
                  <th>Công nợ</th>
                  {canEdit && <th>Thao tác</th>}
                </tr>
              </thead>
              <tbody>
                {suppliers.map((s) => (
                  <tr key={s._id}>
                    <td className="font-semibold text-slate-800">{s.name}</td>
                    <td>{s.contact || '—'}</td>
                    <td>{s.phone || '—'}</td>
                    <td>{s.email || '—'}</td>
                    <td className={s.debt > 0 ? 'text-red-600 font-medium' : ''}>{s.debt?.toLocaleString('vi-VN') || 0}</td>
                    {canEdit && (
                      <td>
                        <div className="flex items-center gap-1">
                          <button onClick={() => { setEditing(s); setForm({ name: s.name, contact: s.contact, phone: s.phone, email: s.email, address: s.address, debt: s.debt }); setModalOpen(true); }} className="btn btn-ghost btn-sm"><Pencil size={14} /></button>
                          {user?.role === 'admin' && <button onClick={() => handleDelete(s._id)} className="btn btn-ghost btn-sm text-red-500"><Trash2 size={14} /></button>}
                        </div>
                      </td>
                    )}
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

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Sửa nhà cung cấp' : 'Thêm nhà cung cấp'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div><label className="label">Tên nhà cung cấp *</label><input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="label">Người liên hệ</label><input className="input" value={form.contact} onChange={(e) => setForm({ ...form, contact: e.target.value })} /></div>
            <div><label className="label">Điện thoại</label><input className="input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
          </div>
          <div><label className="label">Email</label><input type="email" className="input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
          <div><label className="label">Địa chỉ</label><input className="input" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></div>
          <div className="flex gap-3 pt-2">
            <button type="submit" disabled={submitting} className="btn btn-primary flex-1">{submitting ? 'Đang xử lý...' : editing ? 'Cập nhật' : 'Tạo mới'}</button>
            <button type="button" onClick={() => setModalOpen(false)} className="btn btn-secondary">Hủy</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default SuppliersPage;
