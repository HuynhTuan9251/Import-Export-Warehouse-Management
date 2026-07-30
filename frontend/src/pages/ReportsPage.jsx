import { useState, useEffect } from 'react';
import { getStats, getTopProducts } from '../api/index.js';
import LoadingSpinner from '../components/common/LoadingSpinner.jsx';
import toast from 'react-hot-toast';
import { Download, Calendar, TrendingUp } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const ReportsPage = () => {
  const [stats, setStats] = useState(null);
  const [topProducts, setTopProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState({ from: '', to: '' });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [sRes, tRes] = await Promise.all([
        getStats(dateRange),
        getTopProducts({ ...dateRange, limit: 20 })
      ]);
      setStats(sRes.data);
      setTopProducts(tRes.data);
    } catch (err) { toast.error('Lỗi tải báo cáo'); } finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, []);

  const handleFilter = (e) => {
    e.preventDefault();
    fetchData();
  };

  const handleExport = () => {
    const params = new URLSearchParams();
    if (dateRange.from) params.append('from', dateRange.from);
    if (dateRange.to) params.append('to', dateRange.to);
    window.open(`/api/reports/export-excel?${params.toString()}`, '_blank');
  };

  const fmt = (v) => v?.toLocaleString('vi-VN') || '0';

  if (loading && !stats) return <LoadingSpinner />;

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Báo cáo thống kê</h1>
          <p className="text-sm text-slate-500">Thống kê dữ liệu xuất nhập tồn</p>
        </div>
        <button onClick={handleExport} className="btn btn-success">
          <Download size={18} /> Xuất Excel
        </button>
      </div>

      <div className="card p-4 bg-white border-slate-200">
        <form onSubmit={handleFilter} className="flex flex-wrap items-end gap-4">
          <div>
            <label className="label flex items-center gap-1"><Calendar size={14}/> Từ ngày</label>
            <input type="date" className="input" value={dateRange.from} onChange={(e) => setDateRange({ ...dateRange, from: e.target.value })} />
          </div>
          <div>
            <label className="label flex items-center gap-1"><Calendar size={14}/> Đến ngày</label>
            <input type="date" className="input" value={dateRange.to} onChange={(e) => setDateRange({ ...dateRange, to: e.target.value })} />
          </div>
          <button type="submit" className="btn btn-primary h-[42px] px-6">Lọc dữ liệu</button>
          <button type="button" onClick={() => { setDateRange({ from: '', to: '' }); fetchData(); }} className="btn btn-secondary h-[42px]">Xóa lọc</button>
        </form>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card p-5 border-l-4 border-l-blue-500">
          <p className="text-slate-500 text-sm font-medium">Tổng giá trị nhập</p>
          <p className="text-2xl font-bold text-slate-800 mt-1">{fmt(stats?.totalImportValue)} ₫</p>
          <p className="text-xs text-slate-400 mt-2">{stats?.totalImportOrders} phiếu đã duyệt</p>
        </div>
        <div className="card p-5 border-l-4 border-l-purple-500">
          <p className="text-slate-500 text-sm font-medium">Tổng giá trị xuất</p>
          <p className="text-2xl font-bold text-slate-800 mt-1">{fmt(stats?.totalExportValue)} ₫</p>
          <p className="text-xs text-slate-400 mt-2">{stats?.totalExportOrders} phiếu đã duyệt</p>
        </div>
        <div className="card p-5 border-l-4 border-l-emerald-500">
          <p className="text-slate-500 text-sm font-medium">Lợi nhuận gộp</p>
          <p className="text-2xl font-bold text-emerald-600 mt-1">{fmt(stats?.profit)} ₫</p>
          <p className="text-xs text-slate-400 mt-2">Giá trị xuất - Giá trị nhập</p>
        </div>
        <div className="card p-5 border-l-4 border-l-amber-500">
          <p className="text-slate-500 text-sm font-medium">Tổng SP đang kinh doanh</p>
          <p className="text-2xl font-bold text-slate-800 mt-1">{stats?.totalProducts}</p>
          <p className="text-xs text-slate-400 mt-2">Tổng tồn: {fmt(stats?.totalInventoryItems)} đơn vị</p>
        </div>
      </div>

      <div className="card p-5">
        <h3 className="font-bold text-slate-800 mb-6 flex items-center gap-2">
          <TrendingUp size={18} className="text-blue-500" /> Biểu đồ luân chuyển hàng hóa (Top 10)
        </h3>
        <ResponsiveContainer width="100%" height={350}>
          <BarChart data={topProducts.slice(0, 10).map(p => ({ name: p.product.name, nhap: p.importQty, xuat: p.exportQty }))}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
            <XAxis dataKey="name" fontSize={11} tick={{ fill: '#64748b' }} tickFormatter={(val) => val.length > 15 ? val.slice(0, 15) + '...' : val} />
            <YAxis fontSize={12} tick={{ fill: '#64748b' }} />
            <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
            <Bar dataKey="nhap" name="SL Nhập" fill="#3b82f6" radius={[4, 4, 0, 0]} />
            <Bar dataKey="xuat" name="SL Xuất" fill="#a855f7" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="card bg-white overflow-hidden">
        <div className="p-4 border-b border-slate-200">
          <h3 className="font-bold text-slate-800">Chi tiết luân chuyển sản phẩm</h3>
        </div>
        <div className="table-container border-0 rounded-none">
          <table className="table">
            <thead>
              <tr><th>SKU</th><th>Sản phẩm</th><th>ĐVT</th><th className="text-right">SL Nhập</th><th className="text-right">Giá trị nhập</th><th className="text-right">SL Xuất</th><th className="text-right">Giá trị xuất</th></tr>
            </thead>
            <tbody>
              {topProducts.map((p) => (
                <tr key={p.product._id}>
                  <td className="font-mono text-xs">{p.product.sku}</td>
                  <td className="font-medium">{p.product.name}</td>
                  <td>{p.product.unit}</td>
                  <td className="text-right">{fmt(p.importQty)}</td>
                  <td className="text-right text-blue-600">{fmt(p.importValue)}</td>
                  <td className="text-right">{fmt(p.exportQty)}</td>
                  <td className="text-right text-purple-600">{fmt(p.exportValue)}</td>
                </tr>
              ))}
              {topProducts.length === 0 && <tr><td colSpan="7" className="text-center text-slate-400 py-8">Không có dữ liệu</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ReportsPage;
