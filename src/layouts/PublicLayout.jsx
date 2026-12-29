import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import ChatWidget from '../components/ai/ChatWidget.jsx';
import BookingModal from '../components/home/BookingModal.jsx';
import '../styles/home.css';

const LINKS = [
  ['/', 'Home'],
  ['/menu', 'Menu'],
  ['/about', 'About Us'],
];

export default function PublicLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [booking, setBooking] = useState(null); // null: đóng form; {}: form trống; có dữ liệu: AI điền sẵn
  const [toast, setToast] = useState(null);

  const showToast = (type, message) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 5000);
  };

  return (
    <div className="page-home">
      <nav className="navbar navbar-expand-lg fixed-top">
        <div className="container">
          <Link className="navbar-brand" to="/">Foodie</Link>
          <button
            type="button"
            className="navbar-toggler"
            aria-label="Mở menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <span className="navbar-toggler-icon" />
          </button>
          <div className={`collapse navbar-collapse ${menuOpen ? 'show' : ''}`}>
            <ul className="navbar-nav mx-auto">
              {LINKS.map(([to, label]) => (
                <li className="nav-item" key={to}>
                  <NavLink className="nav-link" to={to} end onClick={() => setMenuOpen(false)}>{label}</NavLink>
                </li>
              ))}
            </ul>
            <button type="button" className="btn btn-book ms-3" onClick={() => setBooking({})}>
              <i className="fas fa-calendar-check me-2" />Đặt bàn
            </button>
          </div>
        </div>
      </nav>

      <Outlet />

      <footer className="footer">
        <div className="container">
          <div className="row">
            <div className="col-md-4 mb-4">
              <h5>Foodie Restaurant</h5>
              <p>Nơi hội tụ tinh hoa ẩm thực, mang đến những trải nghiệm đáng nhớ cho thực khách.</p>
            </div>
            <div className="col-md-4 mb-4">
              <h5>Thông tin liên hệ</h5>
              <p><i className="fas fa-map-marker-alt me-2" /> số 01 Võ Văn Ngân, Phường Linh Chiểu, TP. Thủ Đức, TP. Hồ Chí Minh</p>
              <p><i className="fas fa-phone me-2" /> 0392286606</p>
              <p><i className="fas fa-envelope me-2" /> ninhanhtu1704@gmail.com</p>
            </div>
            <div className="col-md-4 mb-4">
              <h5>Giờ mở cửa</h5>
              <p>Thứ 2 - Thứ 6: 10:00 - 22:00</p>
              <p>Thứ 7 - Chủ nhật: 09:00 - 23:00</p>
            </div>
          </div>
          <hr className="bg-secondary" />
          <div className="text-center pt-3">
            <p className="small mb-0">© 2026 Foodie Restaurant. All rights reserved.</p>
          </div>
        </div>
      </footer>

      <ChatWidget context="WEB" chatKey="web" onBooking={(draft) => setBooking({ ...draft, source: 'AI' })} />

      {booking && (
        <BookingModal
          draft={booking}
          onClose={() => setBooking(null)}
          onSuccess={() => {
            setBooking(null);
            showToast('success', 'Gửi yêu cầu đặt bàn thành công! Vui lòng chờ xác nhận.');
          }}
        />
      )}
      {toast && (
        <div className="toast-container position-fixed bottom-0 end-0 p-3">
          <div className={`toast show align-items-center text-bg-${toast.type} border-0`} role="alert">
            <div className="d-flex">
              <div className="toast-body"><i className="fas fa-check-circle me-2" />{toast.message}</div>
              <button type="button" className="btn-close btn-close-white me-2 m-auto" aria-label="Đóng" onClick={() => setToast(null)} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
