import { lazy, Suspense } from 'react';
import { Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { Loading } from '../components/common/Status.jsx';
import { StompProvider } from '../contexts/StompContext.jsx';
import ProtectedRoute from './ProtectedRoute.jsx';

const PublicLayout = lazy(() => import('../layouts/PublicLayout.jsx'));
const HomePage = lazy(() => import('../pages/public/HomePage.jsx'));
const MenuPage = lazy(() => import('../pages/public/MenuPage.jsx'));
const AboutPage = lazy(() => import('../pages/public/AboutPage.jsx'));
const NotFoundPage = lazy(() => import('../pages/public/NotFoundPage.jsx'));
const LoginPage = lazy(() => import('../pages/auth/LoginPage.jsx'));
const ForgotPasswordPage = lazy(() => import('../pages/auth/ForgotPasswordPage.jsx'));
const ResetPasswordPage = lazy(() => import('../pages/auth/ResetPasswordPage.jsx'));
const AdminLayout = lazy(() => import('../layouts/AdminLayout.jsx'));
const DashboardPage = lazy(() => import('../pages/admin/DashboardPage.jsx'));
const OrdersPage = lazy(() => import('../pages/admin/OrdersPage.jsx'));
const CategoriesPage = lazy(() => import('../pages/admin/CategoriesPage.jsx'));
const DishesPage = lazy(() => import('../pages/admin/DishesPage.jsx'));
const TablesPage = lazy(() => import('../pages/admin/TablesPage.jsx'));
const DiscountsPage = lazy(() => import('../pages/admin/DiscountsPage.jsx'));
const StaffPage = lazy(() => import('../pages/admin/StaffPage.jsx'));
const ProfilePage = lazy(() => import('../pages/admin/ProfilePage.jsx'));
const ReservationsPage = lazy(() => import('../pages/admin/ReservationsPage.jsx'));
const AuditLogsPage = lazy(() => import('../pages/admin/AuditLogsPage.jsx'));
const WaiterPage = lazy(() => import('../pages/waiter/WaiterPage.jsx'));
const InvoicePage = lazy(() => import('../pages/waiter/InvoicePage.jsx'));
const ChefPage = lazy(() => import('../pages/chef/ChefPage.jsx'));
const TableLoginPage = lazy(() => import('../pages/customer/TableLoginPage.jsx'));
const TableMenuPage = lazy(() => import('../pages/customer/TableMenuPage.jsx'));
const TableBillPage = lazy(() => import('../pages/customer/TableBillPage.jsx'));

const realtime = (
  <StompProvider>
    <Outlet />
  </StompProvider>
);

/** Giữ nguyên các đường dẫn của bản Thymeleaf. */
export default function AppRoutes() {
  return (
    <Suspense fallback={<Loading text="Đang tải..." />}>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route index element={<HomePage />} />
          <Route path="menu" element={<MenuPage />} />
          <Route path="about" element={<AboutPage />} />
        </Route>

        <Route path="auth/login" element={<LoginPage />} />
        <Route path="forgot-password" element={<ForgotPasswordPage />} />
        <Route path="reset-password" element={<ResetPasswordPage />} />

        <Route element={<ProtectedRoute role="ADMIN" />}>
          <Route element={realtime}>
            <Route path="admin" element={<AdminLayout />}>
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={<DashboardPage />} />
              <Route path="orders" element={<OrdersPage />} />
              <Route path="categories" element={<CategoriesPage />} />
              <Route path="dishes" element={<DishesPage />} />
              <Route path="tables" element={<TablesPage />} />
              <Route path="discounts" element={<DiscountsPage />} />
              <Route path="staff" element={<StaffPage />} />
              <Route path="profile" element={<ProfilePage />} />
              <Route path="reservations" element={<ReservationsPage />} />
              <Route path="audit-logs" element={<AuditLogsPage />} />
            </Route>
          </Route>
        </Route>

        <Route element={<ProtectedRoute role="WAITER" />}>
          <Route element={realtime}>
            <Route path="waiter" element={<WaiterPage />} />
            <Route path="waiter/tables" element={<WaiterPage />} />
            <Route path="waiter/orders" element={<WaiterPage />} />
          </Route>
          <Route path="waiter/print-invoice/:orderId" element={<InvoicePage />} />
        </Route>

        <Route element={<ProtectedRoute role="CHEF" />}>
          <Route element={realtime}>
            <Route path="chef" element={<ChefPage />} />
          </Route>
        </Route>

        <Route path="table" element={realtime}>
          <Route index element={<Navigate to="login" replace />} />
          <Route path="login" element={<TableLoginPage />} />
          <Route path="menu" element={<TableMenuPage />} />
          <Route path="bill" element={<TableBillPage />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}
