import { useCallback, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import AuthCard, { IconInput } from '../../components/common/AuthCard.jsx';
import { Loading } from '../../components/common/Status.jsx';
import { useAsyncData } from '../../hooks/useAsyncData.js';
import { usePageTitle } from '../../hooks/usePageTitle.js';
import { resetPassword, validateResetToken } from '../../services/authService.js';

export default function ResetPasswordPage() {
  usePageTitle('Đặt lại mật khẩu - Foodie');
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') ?? '';
  const validate = useCallback(() => validateResetToken(token || 'missing'), [token]);
  const { error: tokenError, loading } = useAsyncData(validate);

  const [mismatch, setMismatch] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState(null);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const password = form.get('newPassword');
    const matches = password === form.get('confirmPassword');
    setMismatch(!matches);
    if (!matches) return;

    setSubmitting(true);
    setError(null);
    try {
      setMessage((await resetPassword(token, password)).message);
    } catch (e) {
      setError(e.message);
    }
    setSubmitting(false);
  };

  const shownError = error ?? tokenError?.message;
  return (
    <AuthCard icon="fa-unlock-alt" color="success" title="Tạo mật khẩu mới" text="Vui lòng nhập mật khẩu mới cho tài khoản của bạn">
      {loading && <Loading text="Đang kiểm tra link..." />}
      {shownError && <div className="alert alert-danger border-0 small py-2 text-center" role="alert">{shownError}</div>}
      {tokenError && <Link to="/forgot-password" className="small text-center">Gửi lại link khôi phục</Link>}
      {message && (
        <div className="alert alert-success border-0 small py-2 text-center">
          {message}<br />
          <Link to="/auth/login" className="btn btn-sm btn-success mt-2 rounded-pill px-4 fw-bold">Đến trang Đăng nhập</Link>
        </div>
      )}
      {!loading && !tokenError && !message && (
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <IconInput id="newPassword" label="Mật khẩu mới" icon="fa-lock" type="password" placeholder="Ít nhất 6 ký tự" minLength={6} maxLength={72} autoComplete="new-password" required />
          </div>
          <div className="mb-4">
            <IconInput id="confirmPassword" label="Xác nhận mật khẩu" icon="fa-check-circle" type="password" placeholder="Nhập lại mật khẩu" autoComplete="new-password" required />
            {mismatch && <div className="text-danger small mt-1"><i className="fas fa-exclamation-triangle" /> Mật khẩu không khớp!</div>}
          </div>
          <button type="submit" className="btn btn-success w-100 rounded-pill fw-bold py-2 shadow-sm" disabled={submitting}>
            {submitting ? 'Đang lưu...' : 'Lưu mật khẩu'}
          </button>
        </form>
      )}
    </AuthCard>
  );
}
