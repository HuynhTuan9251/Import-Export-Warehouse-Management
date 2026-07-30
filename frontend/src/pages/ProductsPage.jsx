import { useState, useEffect } from 'react';
import { getProducts, createProduct, updateProduct, deleteProduct } from '../api/index.js';
import Modal from '../components/common/Modal.jsx';
import LoadingSpinner from '../components/common/LoadingSpinner.jsx';
import useAuthStore from '../stores/authStore.js';
import toast from 'react-hot-toast';
import { Plus, Pencil, Trash2, Search, ChevronLeft, ChevronRight } from 'lucide-react';

const emptyForm = { sku: '', name: '', category: '', unit: 'Cái', minStock: 10, importPrice: 0, exportPrice: 0, isActive: true };

const ProductsPage = () => {
  const { user } = useAuthStore();
  const canEdit = ['admin', 'warehouse_staff'].includes(user?.role);
  const [products, setProducts] = useState([]);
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
      const { data } = await getProducts({ search, page, limit: 15 });
      setProducts(data.items);
      setTotal(data.total);
      setTotalPages(data.totalPages);
    } catch (err) {
      toast.error('Lỗi tải dữ liệu');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, [page, search]);

  const openCreate = () => { setEditing(null); setForm(emptyForm); setModalOpen(true); };
  const openEdit = (p) => {
    setEditing(p);
    setForm({ sku: p.sku, name: p.name, category: p.category, unit: p.unit, minStock: p.minStock, importPrice: p.importPrice, exportPrice: p.exportPrice, isActive: p.isActive });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (editing) {
        await updateProduct(editing._id, form);
        toast.success('Cập nhật thành công');
      } else {
        await createProduct(form);
        toast.success('Tạo sản phẩm thành công');
      }
      setModalOpen(false);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Lỗi thao tác');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Bạn chắc chắn muốn xóa sản phẩm này?')) return;
    try {
      await deleteProduct(id);
      toast.success('Xóa thành công');
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Lỗi xóa');
    }
  };

  const fmt = (v) => v?.toLocaleString('vi-VN') || '0';

  return (
    <div className="space-y-4 animate-fadeIn">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Quản lý hàng hóa</h1>
          <p className="text-sm text-slate-500">{total} sản phẩm</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Tìm theo tên, SKU..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              className="input pl-9 w-60"
            />
          </div>
          {canEdit && (
            <button onClick={openCreate} className="btn btn-primary">
              <Plus size={16} /> Thêm mới
            </button>
          )}
        </div>
      </div>

      {loading ? <LoadingSpinner /> : (
        <>
          <div className="table-container bg-white">
            <table className="table">
              <thead>
                <tr>
                  <th>SKU</th>
                  <th>Tên sản phẩm</th>
                  <th>Danh mục</th>
                  <th>ĐVT</th>
                  <th>Giá nhập</th>
                  <th>Giá xuất</th>
                  <th>Tồn tối thiểu</th>
                  <th>Trạng thái</th>
                  {canEdit && <th>Thao tác</th>}
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p._id}>
                    <td className="font-mono text-sm font-semibold text-blue-600">{p.sku}</td>
                    <td className="font-medium">{p.name}</td>
                    <td><span className="badge badge-info">{p.category || '—'}</span></td>
                    <td>{p.unit}</td>
                    <td>{fmt(p.importPrice)}</td>
                    <td>{fmt(p.exportPrice)}</td>
                    <td>{p.minStock}</td>
                    <td>
                      <span className={`badge ${p.isActive ? 'badge-success' : 'badge-neutral'}`}>
                        {p.isActive ? 'Hoạt động' : 'Ngưng'}
                      </span>
                    </td>
                    {canEdit && (
                      <td>
                        <div className="flex items-center gap-1">
                          <button onClick={() => openEdit(p)} className="btn btn-ghost btn-sm" title="Sửa">
                            <Pencil size={14} />
                          </button>
                          {user?.role === 'admin' && (
                            <button onClick={() => handleDelete(p._id)} className="btn btn-ghost btn-sm text-red-500" title="Xóa">
                              <Trash2 size={14} />
                            </button>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
                {products.length === 0 && (
                  <tr><td colSpan={9} className="text-center text-slate-400 py-8">Không có dữ liệu</td></tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="btn btn-ghost btn-sm">
                <ChevronLeft size={16} />
              </button>
              <span className="text-sm text-slate-600">Trang {page} / {totalPages}</span>
              <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="btn btn-ghost btn-sm">
                <ChevronRight size={16} />
              </button>
            </div>
          )}
        </>
      )}

      {/* Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Sửa sản phẩm' : 'Thêm sản phẩm'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Mã SKU *</label>
              <input className="input" value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} required disabled={!!editing} />
            </div>
            <div>
              <label className="label">Đơn vị tính *</label>
              <input className="input" value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} required />
            </div>
          </div>
          <div>
            <label className="label">Tên sản phẩm *</label>
            <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </div>
          <div>
            <label className="label">Danh mục</label>
            <input className="input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="label">Giá nhập</label>
              <input type="number" className="input" value={form.importPrice} onChange={(e) => setForm({ ...form, importPrice: Number(e.target.value) })} min="0" />
            </div>
            <div>
              <label className="label">Giá xuất</label>
              <input type="number" className="input" value={form.exportPrice} onChange={(e) => setForm({ ...form, exportPrice: Number(e.target.value) })} min="0" />
            </div>
            <div>
              <label className="label">Tồn tối thiểu</label>
              <input type="number" className="input" value={form.minStock} onChange={(e) => setForm({ ...form, minStock: Number(e.target.value) })} min="0" />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <input type="checkbox" id="isActive" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} className="w-4 h-4 rounded" />
            <label htmlFor="isActive" className="text-sm text-slate-600">Đang hoạt động</label>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="submit" disabled={submitting} className="btn btn-primary flex-1">
              {submitting ? 'Đang xử lý...' : editing ? 'Cập nhật' : 'Tạo mới'}
            </button>
            <button type="button" onClick={() => setModalOpen(false)} className="btn btn-secondary">Hủy</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ProductsPage;
