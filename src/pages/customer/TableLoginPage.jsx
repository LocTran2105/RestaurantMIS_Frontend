import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePageTitle } from '../../hooks/usePageTitle.js';
import { getTableSession, loginTable } from '../../services/customerService.js';
import { REQUIRED_TEXT } from '../../utils/validation.js';
import '../../styles/table-login.css';

export default function TableLoginPage() {
  usePageTitle('Đăng nhập Bàn - Foodie');
  const navigate = useNavigate();
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Đã đăng nhập bàn từ trước thì vào thẳng menu
  useEffect(() => {
    getTableSession().then((session) => session && navigate('/table/menu', { replace: true }), () => {});
  }, [navigate]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const { customerName, tableCode, orderId } = Object.fromEntries(new FormData(event.currentTarget));
    setSubmitting(true);
    setError(null);
    try {
      const order = await loginTable({ customerName: customerName.trim(), tableCode: tableCode.trim(), orderId: Number(orderId) });
      navigate(order.status === 'PENDING_PAYMENT' ? '/table/bill' : '/table/menu', { replace: true });
    } catch (e) {
      setError(e.message);
      setSubmitting(false);
    }
  };

  return (
    <div className="page-table-login">
      <div className="login-card">
        <div className="brand"><i className="fas fa-utensils me-2" />Foodie</div>
        <p className="text-center text-secondary mb-4 small">Vui lòng điền thông tin để bắt đầu gọi món</p>
        {error && <div className="alert alert-danger small rounded-3 fw-medium" role="alert">{error}</div>}
        <form onSubmit={handleSubmit}>
          <Field label="Tên của bạn" name="customerName" maxLength={100} {...REQUIRED_TEXT} />
          <Field label="Mã bàn (Table Code)" name="tableCode" maxLength={10} {...REQUIRED_TEXT} hint="Mã bàn được dán trên góc bàn ăn của bạn." />
          <Field label="Mã hóa đơn" name="orderId" type="number" min="1" max="2147483647" placeholder="VD: 15" hint="Vui lòng hỏi nhân viên phục vụ mã hóa đơn." />
          <button type="submit" className="btn-submit shadow-sm mt-2" disabled={submitting}>{submitting ? 'ĐANG KIỂM TRA...' : 'VÀO MENU GỌI MÓN'}</button>
        </form>
      </div>
    </div>
  );
}

function Field({ label, name, hint, ...input }) {
  return (
    <div className="mb-3">
      <label className="form-label fw-bold small text-dark" htmlFor={name}>{label} <span className="text-danger">*</span></label>
      <input id={name} name={name} type="text" className="form-control" required {...input} />
      {hint && <div className="form-text" style={{ fontSize: '0.75rem' }}>{hint}</div>}
    </div>
  );
}
