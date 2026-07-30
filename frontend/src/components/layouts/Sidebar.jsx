import { NavLink, useLocation } from 'react-router-dom';
import useAuthStore from '../../stores/authStore.js';
import useUiStore from '../../stores/uiStore.js';
import {
  LayoutDashboard, Package, Warehouse, ArrowDownToLine, ArrowUpFromLine,
  ClipboardCheck, Users, UserCheck, BarChart3, AlertTriangle,
  LogOut, ChevronLeft, ChevronRight, X
} from 'lucide-react';

const Sidebar = () => {
  const { user, logout } = useAuthStore();
  const { sidebarOpen, toggleSidebar, setSidebarOpen } = useUiStore();
  const location = useLocation();

  const role = user?.role;

  const menuItems = [
    { path: '/', icon: LayoutDashboard, label: 'Dashboard', roles: ['admin', 'warehouse_staff', 'accountant'] },
    { path: '/products', icon: Package, label: 'Hàng hóa', roles: ['admin', 'warehouse_staff', 'accountant'] },
    { path: '/warehouses', icon: Warehouse, label: 'Kho hàng', roles: ['admin', 'warehouse_staff'] },
    { path: '/import-orders', icon: ArrowDownToLine, label: 'Nhập kho', roles: ['admin', 'warehouse_staff', 'accountant'] },
    { path: '/export-orders', icon: ArrowUpFromLine, label: 'Xuất kho', roles: ['admin', 'warehouse_staff', 'accountant'] },
    { path: '/inventory', icon: ClipboardCheck, label: 'Tồn kho', roles: ['admin', 'warehouse_staff', 'accountant'] },
    { path: '/stock-adjustments', icon: ClipboardCheck, label: 'Kiểm kê', roles: ['admin', 'warehouse_staff'] },
    { path: '/suppliers', icon: Users, label: 'Nhà cung cấp', roles: ['admin', 'warehouse_staff'] },
    { path: '/customers', icon: UserCheck, label: 'Khách hàng', roles: ['admin', 'warehouse_staff'] },
    { path: '/reports', icon: BarChart3, label: 'Báo cáo', roles: ['admin', 'accountant'] },
    { path: '/alerts', icon: AlertTriangle, label: 'Cảnh báo', roles: ['admin', 'warehouse_staff'] },
  ];

  const filteredMenu = menuItems.filter(item => item.roles.includes(role));

  const roleLabels = {
    admin: 'Quản trị viên',
    warehouse_staff: 'Nhân viên kho',
    accountant: 'Kế toán',
  };

  const handleLogout = () => {
    logout();
    window.location.href = '/login';
  };

  return (
    <>
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`fixed top-0 left-0 h-full z-50 flex flex-col transition-all duration-300 ease-in-out
          ${sidebarOpen ? 'w-64' : 'w-20'}
          lg:relative lg:z-auto
          ${!sidebarOpen ? '-translate-x-full lg:translate-x-0' : 'translate-x-0'}
        `}
        style={{ background: 'var(--color-sidebar)' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-white/10">
          {sidebarOpen && (
            <div className="animate-fadeIn">
              <h1 className="text-white font-bold text-lg leading-tight">WMS</h1>
              <p className="text-blue-300 text-xs">Warehouse Management</p>
            </div>
          )}
          <button
            onClick={toggleSidebar}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors lg:block hidden"
          >
            {sidebarOpen ? <ChevronLeft size={18} /> : <ChevronRight size={18} />}
          </button>
          <button
            onClick={() => setSidebarOpen(false)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors lg:hidden"
          >
            <X size={18} />
          </button>
        </div>

        {/* User info */}
        {sidebarOpen && (
          <div className="px-4 py-3 border-b border-white/10 animate-fadeIn">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-white font-bold text-sm">
                {user?.fullName?.charAt(0) || 'U'}
              </div>
              <div className="overflow-hidden">
                <p className="text-white text-sm font-medium truncate">{user?.fullName}</p>
                <p className="text-blue-300 text-xs">{roleLabels[role]}</p>
              </div>
            </div>
          </div>
        )}

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-3 px-2">
          {filteredMenu.map(({ path, icon: Icon, label }) => (
            <NavLink
              key={path}
              to={path}
              onClick={() => window.innerWidth < 1024 && setSidebarOpen(false)}
              className={({ isActive }) => `
                flex items-center gap-3 px-3 py-2.5 mb-0.5 rounded-lg text-sm font-medium
                transition-all duration-200 group
                ${isActive
                  ? 'bg-gradient-to-r from-blue-600/90 to-blue-700/70 text-white shadow-lg shadow-blue-600/20'
                  : 'text-slate-400 hover:text-white hover:bg-white/8'
                }
              `}
            >
              <Icon size={20} className="shrink-0" />
              {sidebarOpen && <span className="truncate">{label}</span>}
            </NavLink>
          ))}
        </nav>

        {/* Logout */}
        <div className="p-2 border-t border-white/10">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium
              text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-all duration-200"
          >
            <LogOut size={20} className="shrink-0" />
            {sidebarOpen && <span>Đăng xuất</span>}
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
