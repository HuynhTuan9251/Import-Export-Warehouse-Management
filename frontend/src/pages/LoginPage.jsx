import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { login } from '../api/index.js';
import useAuthStore from '../stores/authStore.js';
import toast from 'react-hot-toast';
import { Warehouse, Eye, EyeOff } from 'lucide-react';

const LoginPage = () => {
  const [form, setForm] = useState({ username: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const [errors, setErrors] = useState({});
  const setAuth = useAuthStore((s) => s.setAuth);
  const navigate = useNavigate();

  const validate = () => {
    const errs = {};
    if (!form.username.trim()) errs.username = 'Vui lòng nhập tài khoản';
    if (!form.password) errs.password = 'Vui lòng nhập mật khẩu';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      const { data } = await login(form);
      setAuth(data.user, data.token);
      toast.success(`Xin chào, ${data.user.fullName}!`);
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Đăng nhập thất bại');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 px-4">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-96 h-96 rounded-full bg-blue-500/10 blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 rounded-full bg-purple-500/10 blur-3xl" />
      </div>

      <div className="relative w-full max-w-md animate-scaleIn">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 shadow-lg shadow-blue-500/30 mb-4">
            <Warehouse className="text-white" size={32} />
          </div>
          <h1 className="text-3xl font-bold text-white mb-1">WMS Login</h1>
          <p className="text-blue-200/80">Hệ thống Quản lý Kho Xuất Nhập Khẩu</p>
        </div>

        {/* Form */}
        <div className="bg-white/10 backdrop-blur-xl rounded-2xl border border-white/20 p-8 shadow-2xl">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-blue-100 mb-1.5">Tài khoản</label>
              <input
                type="text"
                value={form.username}
                onChange={(e) => { setForm({ ...form, username: e.target.value }); setErrors({}); }}
                className={`w-full px-4 py-3 rounded-xl bg-white/10 border text-white placeholder-blue-200/50
                  focus:outline-none focus:ring-2 focus:ring-blue-400 transition-all
                  ${errors.username ? 'border-red-400' : 'border-white/20'}`}
                placeholder="Nhập tài khoản"
                autoFocus
              />
              {errors.username && <p className="text-red-300 text-xs mt-1">{errors.username}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-blue-100 mb-1.5">Mật khẩu</label>
              <div className="relative">
                <input
                  type={showPw ? 'text' : 'password'}
                  value={form.password}
                  onChange={(e) => { setForm({ ...form, password: e.target.value }); setErrors({}); }}
                  className={`w-full px-4 py-3 rounded-xl bg-white/10 border text-white placeholder-blue-200/50
                    focus:outline-none focus:ring-2 focus:ring-blue-400 transition-all pr-11
                    ${errors.password ? 'border-red-400' : 'border-white/20'}`}
                  placeholder="Nhập mật khẩu"
                />
                <button
                  type="button"
                  onClick={() => setShowPw(!showPw)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-blue-200/60 hover:text-white transition-colors"
                >
                  {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.password && <p className="text-red-300 text-xs mt-1">{errors.password}</p>}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl font-semibold text-white bg-gradient-to-r from-blue-500 to-purple-600
                hover:from-blue-400 hover:to-purple-500 transition-all duration-300 shadow-lg shadow-blue-500/30
                disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Đang đăng nhập...' : 'Đăng nhập'}
            </button>
          </form>

          {/* Demo accounts */}
          <div className="mt-6 pt-5 border-t border-white/10">
            <p className="text-blue-200/60 text-xs text-center mb-3">Tài khoản demo</p>
            <div className="space-y-1.5">
              {[
                { user: 'admin', label: 'Admin' },
                { user: 'staff', label: 'Nhân viên kho' },
                { user: 'accountant', label: 'Kế toán' },
              ].map((acc) => (
                <button
                  key={acc.user}
                  onClick={() => setForm({ username: acc.user, password: '123456' })}
                  className="w-full text-left px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-blue-100 text-xs
                    transition-colors flex justify-between items-center"
                >
                  <span>{acc.label}</span>
                  <span className="text-blue-300/60">{acc.user} / 123456</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
