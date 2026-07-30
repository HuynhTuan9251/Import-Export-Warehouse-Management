import { useState, useEffect } from 'react';
import { getStats, getTopProducts, getLowStockAlerts } from '../api/index.js';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Package, ArrowDownToLine, ArrowUpFromLine, AlertTriangle, TrendingUp, Boxes } from 'lucide-react';
import LoadingSpinner from '../components/common/LoadingSpinner.jsx';

const StatCard = ({ icon: Icon, label, value, color, gradient }) => (
  <div className="card p-5 animate-fadeIn">
    <div className="flex items-start justify-between">
      <div>
        <p className="text-sm text-slate-500 font-medium">{label}</p>
        <p className="text-2xl font-bold text-slate-800 mt-1">{value}</p>
      </div>
      <div className={`p-3 rounded-xl ${gradient}`}>
        <Icon size={22} className="text-white" />
      </div>
    </div>
  </div>
);

const formatVND = (value) => {
  if (value >= 1e9) return `${(value / 1e9).toFixed(1)} tỷ`;
  if (value >= 1e6) return `${(value / 1e6).toFixed(1)} tr`;
  if (value >= 1e3) return `${(value / 1e3).toFixed(0)}k`;
  return value?.toLocaleString('vi-VN') || '0';
};

const COLORS = ['#3b82f6', '#8b5cf6', '#06b6d4', '#10b981', '#f59e0b', '#ef4444', '#ec4899', '#6366f1'];

const DashboardPage = () => {
  const [stats, setStats] = useState(null);
  const [topProducts, setTopProducts] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, topRes, alertRes] = await Promise.all([
          getStats(),
          getTopProducts({ limit: 8 }),
          getLowStockAlerts(),
        ]);
        setStats(statsRes.data);
        setTopProducts(topRes.data);
        setAlerts(alertRes.data.alerts);
      } catch (err) {
        console.error('Dashboard fetch error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <LoadingSpinner />;

  const barData = topProducts.map((p) => ({
    name: p.product.sku,
    nhap: p.importQty || 0,
    xuat: p.exportQty || 0,
  }));

  const pieData = topProducts.map((p) => ({
    name: p.product.name,
    value: p.totalTurnover || 0,
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Dashboard</h1>
        <p className="text-slate-500 text-sm mt-1">Tổng quan hệ thống kho</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard icon={Package} label="Tổng sản phẩm" value={stats?.totalProducts || 0} gradient="bg-gradient-to-br from-blue-500 to-blue-600" />
        <StatCard icon={ArrowDownToLine} label="Giá trị nhập" value={formatVND(stats?.totalImportValue)} gradient="bg-gradient-to-br from-emerald-500 to-emerald-600" />
        <StatCard icon={ArrowUpFromLine} label="Giá trị xuất" value={formatVND(stats?.totalExportValue)} gradient="bg-gradient-to-br from-purple-500 to-purple-600" />
        <StatCard icon={AlertTriangle} label="Cảnh báo tồn thấp" value={alerts?.length || 0} gradient="bg-gradient-to-br from-amber-500 to-orange-500" />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Bar chart */}
        <div className="card p-5">
          <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
            <TrendingUp size={18} className="text-blue-500" />
            Top sản phẩm luân chuyển
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={barData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" fontSize={12} tick={{ fill: '#64748b' }} />
              <YAxis fontSize={12} tick={{ fill: '#64748b' }} />
              <Tooltip
                contentStyle={{
                  background: 'white',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                }}
              />
              <Bar dataKey="nhap" name="Nhập" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              <Bar dataKey="xuat" name="Xuất" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Pie chart */}
        <div className="card p-5">
          <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
            <Boxes size={18} className="text-purple-500" />
            Phân bố luân chuyển
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                outerRadius={100}
                innerRadius={50}
                paddingAngle={3}
                dataKey="value"
                label={({ name, percent }) => `${name.slice(0, 12)}… ${(percent * 100).toFixed(0)}%`}
                labelLine={false}
              >
                {pieData.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Low stock alerts */}
      {alerts.length > 0 && (
        <div className="card p-5">
          <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
            <AlertTriangle size={18} className="text-amber-500" />
            Cảnh báo tồn kho thấp ({alerts.length})
          </h3>
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Mã SKU</th>
                  <th>Tên sản phẩm</th>
                  <th>Tồn hiện tại</th>
                  <th>Tồn tối thiểu</th>
                  <th>Thiếu</th>
                </tr>
              </thead>
              <tbody>
                {alerts.slice(0, 10).map((a) => (
                  <tr key={a.product._id}>
                    <td className="font-mono text-sm">{a.product.sku}</td>
                    <td>{a.product.name}</td>
                    <td className="text-red-600 font-semibold">{a.currentStock}</td>
                    <td>{a.product.minStock}</td>
                    <td><span className="badge badge-danger">{a.deficit}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardPage;
