import { useState } from 'react';
import { Link } from 'react-router-dom';
import AuthCard, { IconInput } from '../../components/common/AuthCard.jsx';
import { usePageTitle } from '../../hooks/usePageTitle.js';
import { forgotPassword } from '../../services/authService.js';

export default function ForgotPasswordPage() {
  usePageTitle('Quên mật khẩu - RESTO MIS');
  const [result, setResult] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const email = new FormData(event.currentTarget).get('email');
    setSubmitting(true);
    setResult(null);
    try {
      const { message } = await forgotPassword(email);
      setResult({ color: 'success', message });
    } catch (error) {
      setResult({ color: 'danger', message: error.message });
    }
    setSubmitting(false);
  };

  return (
    <AuthCard icon="fa-key" color="primary" title="Khôi phục mật khẩu" text="Nhập email của bạn để nhận link đặt lại mật khẩu">
      {result && <div className={`alert alert-${result.color} small rounded-3 fw-medium text-center`} role="alert">{result.message}</div>}
      <form onSubmit={handleSubmit}>
        <div className="mb-4">
          <IconInput id="email" label="Địa chỉ Email" icon="fa-envelope" type="email" placeholder="VD: admin@resto.com" required />
        </div>
        <button type="submit" className="btn btn-primary w-100 rounded-pill fw-bold py-2 mb-3 shadow-sm" disabled={submitting}>
          <i className={`fas ${submitting ? 'fa-spinner fa-spin' : 'fa-paper-plane'} me-2`} />
          {submitting ? 'Đang xử lý...' : 'Gửi link khôi phục'}
        </button>
        <div className="text-center">
          <Link to="/auth/login" className="text-decoration-none small text-muted"><i className="fas fa-arrow-left me-1" /> Quay lại đăng nhập</Link>
        </div>
      </form>
    </AuthCard>
  );
}
