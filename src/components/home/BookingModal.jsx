import { useState } from 'react';
import { submitReservation } from '../../services/publicService.js';
import { toDateInput, toTimeInput } from '../../utils/format.js';
import Modal from '../common/Modal.jsx';

export default function BookingModal({ onClose, onSuccess }) {
  const [date, setDate] = useState('');
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [openedAt] = useState(() => new Date());

  const today = toDateInput(openedAt);
  // Đặt trong hôm nay thì phải trước ít nhất 1 giờ; ngày khác thì giờ nào cũng được
  const oneHourLater = new Date(openedAt.getTime() + 60 * 60 * 1000);
  const minTime = date === today && toDateInput(oneHourLater) === today ? toTimeInput(oneHourLater) : undefined;

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await submitReservation(Object.fromEntries(new FormData(event.currentTarget)));
      onSuccess();
    } catch {
      setError('Không gửi được yêu cầu đặt bàn! Vui lòng thử lại sau.');
      setSubmitting(false);
    }
  };

  return (
    <Modal dialogClassName="modal-dialog-centered modal-lg" onClose={onClose}>
      <div className="modal-header">
        <h5 className="modal-title"><i className="fas fa-calendar-alt me-2" />Đặt bàn tại Foodie</h5>
        <button type="button" className="btn-close btn-close-white" aria-label="Đóng" onClick={onClose} />
      </div>
      <form onSubmit={handleSubmit}>
        <div className="modal-body">
          {error && <div className="alert alert-danger" role="alert">{error}</div>}
          <div className="row">
            <Field label="Họ và tên" name="customerName" maxLength={100} required />
            <Field label="Số điện thoại" name="phone" type="tel" pattern="[0-9]{10,11}" title="Số điện thoại gồm 10-11 chữ số" required />
            <Field label="Email" name="email" type="email" maxLength={100} required hint="Chúng tôi sẽ gửi email xác nhận qua địa chỉ này." />
            <Field label="Số lượng khách" name="guestCount" type="number" min="1" max="50" required />
            <Field label="Ngày đặt" name="reservationDate" type="date" min={today} value={date} onChange={(e) => setDate(e.target.value)} required />
            <Field label="Giờ đặt" name="reservationTime" type="time" min={minTime} required />
          </div>
          <div className="mb-3">
            <label className="form-label fw-bold" htmlFor="booking-note">Ghi chú (tùy chọn)</label>
            <textarea id="booking-note" name="note" className="form-control" rows="2" maxLength={100} placeholder="Yêu cầu đặc biệt..." />
          </div>
        </div>
        <div className="modal-footer border-0 pb-4 justify-content-center">
          <button type="submit" className="btn btn-submit text-white px-5 w-auto" disabled={submitting}>
            <i className={`fas ${submitting ? 'fa-spinner fa-spin' : 'fa-paper-plane'} me-2`} />Gửi yêu cầu đặt bàn
          </button>
          <button type="button" className="btn btn-light px-4" onClick={onClose}>Hủy</button>
        </div>
      </form>
    </Modal>
  );
}

function Field({ label, name, hint, ...input }) {
  return (
    <div className="col-md-6 mb-3">
      <label className="form-label fw-bold" htmlFor={`booking-${name}`}>{label} <span className="text-danger">*</span></label>
      <input id={`booking-${name}`} name={name} className="form-control" {...input} />
      {hint && <small className="text-muted">{hint}</small>}
    </div>
  );
}
