import { Suspense, useCallback, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import LogoutDialog from '../components/common/LogoutDialog.jsx';
import { Loading } from '../components/common/Status.jsx';
import { useAuth } from '../contexts/AuthContext.jsx';
import { useTopic } from '../contexts/StompContext.jsx';
import { useAsyncData } from '../hooks/useAsyncData.js';
import { useDialogs } from '../hooks/useDialogs.jsx';
import { useKeepAlive } from '../hooks/useKeepAlive.js';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { reservationApi } from '../services/adminService.js';
import '../styles/admin.css';

const MENU = [
  ['dashboard', 'fa-chart-line', 'Dashboard'],
  ['orders', 'fa-file-invoice-dollar', 'Hóa đơn'],
  ['categories', 'fa-tags', 'Loại món ăn'],
  ['dishes', 'fa-utensils', 'Món ăn'],
  ['tables', 'fa-table', 'Bàn ăn'],
  ['discounts', 'fa-percentage', 'Giảm giá'],
  ['staff', 'fa-users-cog', 'Tài khoản'],
  ['reservations', 'fa-calendar-check', 'Đặt bàn'],
  ['audit-logs', 'fa-history', 'Nhật ký hệ thống'],
];

export default function AdminLayout() {
  usePageTitle('Quản trị nhà hàng - Foodie');
  useKeepAlive();
  const { user } = useAuth();
  const { pathname } = useLocation();
  const { data: pendingCount, reload: reloadCount } = useAsyncData(reservationApi.countPending);
  const { dialogs, notify } = useDialogs();
  const [hasNewReservation, setHasNewReservation] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  useTopic('/topic/admin', (message) => {
    reloadCount();
    if (message === 'NEW_RESERVATION') setHasNewReservation(true);
  });
  useTopic('/topic/tables', reloadCount);
  const showLogoutError = useCallback((error) => notify('warning', 'Không thể đăng xuất', error.message), [notify]);

  const showDot = hasNewReservation && !pathname.endsWith('/reservations');
  return (
    <div className="page-admin">
      <div className="sidebar">
        <div className="sidebar-header">Foodie Admin</div>
        <nav className="sidebar-menu">
          {MENU.map(([path, icon, label]) => (
            <NavLink
              key={path}
              to={path}
              className="nav-item"
              onClick={() => path === 'reservations' && setHasNewReservation(false)}
            >
              <i className={`fas ${icon}`} /> {label}
              {path === 'reservations' && pendingCount > 0 && (
                <span className="badge rounded-pill bg-danger ms-auto badge-res">{pendingCount > 99 ? '99+' : pendingCount}</span>
              )}
              {path === 'reservations' && showDot && <span className="nav-dot d-block" title="Có yêu cầu đặt bàn mới" />}
            </NavLink>
          ))}
          <hr className="sidebar-divider" />
          <NavLink to="profile" className="nav-item" title="Thông tin cá nhân">
            <i className="fas fa-user-circle" /> <span className="text-truncate" style={{ maxWidth: 170 }}>{user.fullName}</span>
          </NavLink>
          <button type="button" className="nav-item logout-btn bg-transparent border-0 w-100" onClick={() => setLoggingOut(true)}>
            <i className="fas fa-sign-out-alt" /> Đăng xuất
          </button>
        </nav>
      </div>

      <main className="main-content">
        <Suspense fallback={<Loading />}>
          <Outlet />
        </Suspense>
      </main>
      {loggingOut && <LogoutDialog onClose={() => setLoggingOut(false)} onError={showLogoutError} />}
      {dialogs}
    </div>
  );
}
