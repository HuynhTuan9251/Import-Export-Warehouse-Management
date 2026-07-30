import { useState, useEffect } from 'react';
import { getLowStockAlerts } from '../api/index.js';
import LoadingSpinner from '../components/common/LoadingSpinner.jsx';
import toast from 'react-hot-toast';
import { AlertTriangle, PackageSearch } from 'lucide-react';
import { Link } from 'react-router-dom';

const AlertsPage = () => {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const { data } = await getLowStockAlerts();
        setAlerts(data.alerts);
      } catch (err) { toast.error('Lỗi tải cảnh báo'); } finally { setLoading(false); }
    };
    fetchData();
  }, []);

  return (
    <div className="space-y-6 animate-fadeIn">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Cảnh báo tồn kho</h1>
        <p className="text-sm text-slate-500">Danh sách các sản phẩm có tổng tồn kho dưới mức tối thiểu</p>
      </div>

      {loading ? <LoadingSpinner /> : (
        <>
          {alerts.length > 0 ? (
            <div className="space-y-4">
              <div className="bg-amber-50 border-l-4 border-amber-500 p-4 rounded-r-lg flex items-start gap-3">
                <AlertTriangle className="text-amber-500 shrink-0 mt-0.5" size={20} />
                <div>
                  <h3 className="font-bold text-amber-800">Cần chú ý nhập hàng!</h3>
                  <p className="text-sm text-amber-700 mt-1">Phát hiện {alerts.length} sản phẩm sắp hoặc đã hết hàng trong kho. Vui lòng kiểm tra và lên kế hoạch nhập hàng.</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {alerts.map((a) => (
                  <div key={a.product._id} className="card p-5 border border-red-200 bg-gradient-to-b from-white to-red-50/30">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <span className="text-xs font-mono font-bold text-slate-400 mb-1 block">{a.product.sku}</span>
                        <h3 className="font-bold text-slate-800 leading-tight">{a.product.name}</h3>
                      </div>
                      <div className="bg-red-100 text-red-700 font-bold px-2 py-1 rounded text-sm shrink-0">
                        Thiếu {a.deficit}
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-slate-500">Định mức tối thiểu:</span>
                        <span className="font-medium text-slate-800">{a.product.minStock} {a.product.unit}</span>
                      </div>
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-slate-500">Tồn kho hiện tại:</span>
                        <span className="font-bold text-red-600 text-lg">{a.currentStock} {a.product.unit}</span>
                      </div>
                    </div>

                    <div className="mt-5 pt-4 border-t border-slate-200">
                      <Link to="/import-orders" className="btn btn-primary w-full justify-center">
                        Tạo phiếu nhập
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="card p-12 flex flex-col items-center justify-center text-slate-400 border-dashed">
              <PackageSearch size={48} className="mb-4 text-emerald-400" />
              <p className="text-lg font-medium text-slate-600 mb-1">Kho hàng ổn định</p>
              <p>Tất cả sản phẩm đều đang ở trên mức tồn kho tối thiểu.</p>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default AlertsPage;
