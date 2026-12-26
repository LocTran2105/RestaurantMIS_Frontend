import { Link } from 'react-router-dom';
import { usePageTitle } from '../../hooks/usePageTitle.js';

export default function NotFoundPage() {
  usePageTitle('Không tìm thấy trang - Foodie');
  return (
    <div className="d-flex flex-column align-items-center justify-content-center text-center p-4" style={{ minHeight: '100vh' }}>
      <h1 className="fw-bold">404</h1>
      <p className="text-muted">Không tìm thấy trang bạn yêu cầu.</p>
      <Link to="/" className="btn btn-dark rounded-pill px-4">Về trang chủ</Link>
    </div>
  );
}
