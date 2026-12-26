import { useEffect, useState } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { LoadError, Loading } from '../components/common/Status.jsx';
import { useAuth } from '../contexts/AuthContext.jsx';

/** Chỉ quyết định hiển thị; quyền truy cập dữ liệu vẫn do AuthInterceptor ở backend kiểm tra. */
export default function ProtectedRoute({ role }) {
  const { user, loadUser } = useAuth();
  const [error, setError] = useState(null);
  const unknown = user === undefined;

  useEffect(() => {
    if (unknown && !error) loadUser().catch(setError);
  }, [unknown, error, loadUser]);

  if (unknown) return error ? <LoadError error={error} onRetry={() => setError(null)} /> : <Loading />;
  if (user === null) return <Navigate to="/auth/login" replace />;
  if (user.role !== role) return <Navigate to="/auth/login?error=access_denied" replace />;
  return <Outlet />;
}
