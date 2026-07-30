import { useState, useEffect } from 'react';
import { getInventory, getWarehouses, getProducts } from '../api/index.js';
import LoadingSpinner from '../components/common/LoadingSpinner.jsx';
import toast from 'react-hot-toast';
import { ChevronLeft, ChevronRight, PackageSearch } from 'lucide-react';
import dayjs from 'dayjs';

const InventoryPage = () => {
  const [inventory, setInventory] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const [warehouses, setWarehouses] = useState([]);
  const [products, setProducts] = useState([]);
  const [warehouseId, setWarehouseId] = useState('');
  const [productId, setProductId] = useState('');

  const fetchData = async () => {
    setLoading(true);
    try {
      const { data } = await getInventory({ warehouseId, productId, page, limit: 15 });
      setInventory(data.items); setTotal(data.total); setTotalPages(data.totalPages);
    } catch (err) { toast.error('Lỗi tải dữ liệu tồn kho'); } finally { setLoading(false); }
  };

  useEffect(() => {
    const loadFilters = async () => {
      try {
        const [wRes, pRes] = await Promise.all([getWarehouses(), getProducts({ limit: 1000 })]);
        setWarehouses(wRes.data || []); setProducts(pRes.data.items || []);
      } catch (e) { console.log(e); }
    };
    loadFilters();
  }, []);

  useEffect(() => { fetchData(); }, [page, warehouseId, productId]);

  const fmt = (v) => v?.toLocaleString('vi-VN') || '0';

  return (
    <div className="space-y-4 animate-fadeIn">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Tồn kho chi tiết</h1>
          <p className="text-sm text-slate-500">{total} bản ghi</p>
        </div>
      </div>

      {/* Filters */}
      <div className="card p-4 flex flex-wrap gap-4 items-end bg-blue-50/50 border-blue-100">
        <div className="flex-1 min-w-[200px]">
          <label className="label text-blue-800">Kho hàng</label>
          <select className="input" value={warehouseId} onChange={(e) => { setWarehouseId(e.target.value); setPage(1); }}>
            <option value="">Tất cả kho</option>
            {warehouses.map(w => <option key={w._id} value={w._id}>{w.name}</option>)}
          </select>
        </div>
        <div className="flex-1 min-w-[200px]">
          <label className="label text-blue-800">Sản phẩm</label>
          <select className="input" value={productId} onChange={(e) => { setProductId(e.target.value); setPage(1); }}>
            <option value="">Tất cả sản phẩm</option>
            {products.map(p => <option key={p._id} value={p._id}>[{p.sku}] {p.name}</option>)}
          </select>
        </div>
      </div>

      {loading ? <LoadingSpinner /> : (
        <>
          {inventory.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {inventory.map((inv) => (
                <div key={inv._id} className="card p-5 border-l-4 border-l-blue-500 hover:border-l-blue-600 transition-all">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <span className="text-xs font-mono font-bold text-slate-400 mb-1 block">{inv.productId?.sku}</span>
                      <h3 className="font-bold text-slate-800 leading-tight">{inv.productId?.name}</h3>
                    </div>
                    <div className="bg-blue-100 text-blue-700 px-3 py-1 rounded-lg text-xl font-bold shrink-0">
                      {inv.quantity} <span className="text-sm font-normal ml-1">{inv.productId?.unit}</span>
                    </div>
                  </div>

                  <div className="space-y-2 mt-4 pt-4 border-t border-slate-100 text-sm">
                    <div className="flex justify-between text-slate-600">
                      <span>Kho hàng:</span>
                      <span className="font-medium text-slate-800">{inv.warehouseId?.name}</span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>Giá nhập:</span>
                      <span className="font-medium">{fmt(inv.productId?.importPrice)}đ</span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>Giá xuất:</span>
                      <span className="font-medium">{fmt(inv.productId?.exportPrice)}đ</span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>Tổng giá trị tồn:</span>
                      <span className="font-semibold text-blue-600">{fmt(inv.quantity * (inv.productId?.importPrice || 0))}đ</span>
                    </div>
                  </div>

                  <div className="mt-4 text-xs text-slate-400 text-right">
                    Cập nhật lần cuối: {dayjs(inv.lastUpdated).format('HH:mm DD/MM/YYYY')}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="card p-12 flex flex-col items-center justify-center text-slate-400 border-dashed">
              <PackageSearch size={48} className="mb-4 opacity-50" />
              <p>Không tìm thấy dữ liệu tồn kho phù hợp.</p>
            </div>
          )}

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-6">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="btn btn-ghost btn-sm"><ChevronLeft size={16} /></button>
              <span className="text-sm text-slate-600">Trang {page} / {totalPages}</span>
              <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="btn btn-ghost btn-sm"><ChevronRight size={16} /></button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default InventoryPage;
