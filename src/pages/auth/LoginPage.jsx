import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { usePageTitle } from '../../hooks/usePageTitle.js';
import { ROLE_HOME } from '../../utils/labels.js';
import '../../styles/login.css';

export default function LoginPage() {
  usePageTitle('Foodie - Đăng Nhập Quản Lý Nhà Hàng');
  const { login } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(
    searchParams.get('error') === 'access_denied' ? 'Tài khoản của bạn không có quyền truy cập trang này!' : null,
  );

  const handleSubmit = async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setSubmitting(true);
    setError(null);
    try {
      const user = await login(form.get('username'), form.get('password'));
      navigate(ROLE_HOME[user.role] ?? '/', { replace: true });
    } catch (e) {
      setError(e.message);
      setSubmitting(false);
    }
  };

  return (
    <div className="page-login">
      <div className="container">
        <div className="login-panel">
          <div className="login-header">
            <div className="logo">🍽️</div>
            <h1>Foodie</h1>
            <p className="welcome">Welcome Back!</p>
            <p className="subtitle">Quản lý nhà hàng của bạn</p>
          </div>

          {error && <div className="alert alert-danger" role="alert">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="username">TÊN ĐĂNG NHẬP</label>
              <input type="text" id="username" name="username" placeholder="Nhập tên đăng nhập" autoComplete="username" required />
            </div>
            <div className="form-group">
              <label htmlFor="password">MẬT KHẨU</label>
              <input type="password" id="password" name="password" placeholder="Nhập mật khẩu của bạn" autoComplete="current-password" required />
            </div>
            <div className="form-group-submit">
              <button type="submit" disabled={submitting}>{submitting ? 'Đang đăng nhập...' : 'Đăng Nhập'}</button>
            </div>
            <Link to="/forgot-password" className="forgot-link">Quên mật khẩu?</Link>
          </form>
        </div>
      </div>
    </div>
  );
}
