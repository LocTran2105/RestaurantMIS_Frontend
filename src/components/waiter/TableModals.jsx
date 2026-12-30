import { useState } from 'react';
import { formatTimeDate, toDateTimeInput } from '../../utils/format.js';
import { EMAIL, MAX_GUESTS, PHONE, REQUIRED_TEXT } from '../../utils/validation.js';
import FormModal, { Field } from '../admin/FormModal.jsx';
import Modal from '../common/Modal.jsx';

const ROUNDED = { borderRadius: 20 };

/** Khóa nút trong lúc gọi API để không tạo hai hóa đơn khi bấm nhanh. */
function BusyButton({ onClick, className, children }) {
  const [busy, setBusy] = useState(false);
  const handleClick = async () => {
    setBusy(true);
    const done = await onClick();
    if (!done) setBusy(false);
  };
  return <button type="button" className={className} disabled={busy} onClick={handleClick}>{children}</button>;
}

export function EmptyTableModal({ table, onOpen, onReserve, onClose }) {
  return (
    <Modal dialogClassName="modal-dialog-centered" contentStyle={ROUNDED} onClose={onClose}>
      <div className="modal-header border-0 pb-0">
        <h5 className="fw-bold text-primary mb-0">{table.tableName}</h5>
        <button type="button" className="btn-close" aria-label="Đóng" onClick={onClose} />
      </div>
      <div className="modal-body p-4 text-center">
        <BusyButton className="btn btn-success btn-lg w-100 mb-3 py-3 fw-800 rounded-4 shadow-sm" onClick={onOpen}><i className="fas fa-plus-circle me-2" /> MỞ BÀN / TẠO HÓA ĐƠN</BusyButton>
        <button type="button" className="btn btn-warning btn-lg w-100 py-3 fw-800 rounded-4 shadow-sm" onClick={onReserve}><i className="fas fa-calendar-alt me-2" /> ĐẶT BÀN TRƯỚC</button>
      </div>
    </Modal>
  );
}

export function ReserveFormModal({ onSubmit, onClose }) {
  const [now] = useState(() => toDateTimeInput(new Date()));
  return (
    <FormModal title="Thông tin Đặt bàn" submitText="Xác nhận đặt" onSubmit={onSubmit} onClose={onClose}>
      <Field label="Tên khách hàng" name="customerName" maxLength={100} {...REQUIRED_TEXT} />
      <Field label="Số điện thoại" name="phone" {...PHONE} required />
      <Field label="Email" name="email" {...EMAIL} />
      <Field label="Thời gian đến" name="reservationTime" type="datetime-local" min={now} defaultValue={now} required />
      <Field label="Số lượng khách" name="guestCount" type="number" min="1" max={MAX_GUESTS} defaultValue="2" required />
      <Field label="Ghi chú" name="note" maxLength={255} />
    </FormModal>
  );
}

export function ReservedTableModal({ reservation, onOpen, onCancel, onClose }) {
  return (
    <Modal dialogClassName="modal-dialog-centered" contentStyle={ROUNDED} onClose={onClose}>
      <div className="modal-header border-0 pb-0">
        <h5 className="fw-bold text-warning mb-0"><i className="fas fa-id-card me-2" />Chi tiết đặt chỗ</h5>
        <button type="button" className="btn-close" aria-label="Đóng" onClick={onClose} />
      </div>
      <div className="modal-body p-4">
        <div className="p-3 rounded-4 mb-4" style={{ background: '#fffbeb', border: '1px solid #fef3c7' }}>
          {reservation ? (
            <>
              <div className="h5 fw-bold text-dark mb-1">{reservation.customerName}</div>
              <div className="text-secondary small mb-3"><i className="fas fa-phone me-1" /> {reservation.phone}</div>
              <div className="d-flex justify-content-between border-top pt-2 mt-2">
                <span><i className="fas fa-users me-1" /> {reservation.guestCount} khách</span>
                <span className="fw-bold text-primary"><i className="fas fa-calendar-alt me-1" />{formatTimeDate(reservation.reservationTime)}</span>
              </div>
              {reservation.note?.trim() && (
                <div className="mt-3 p-2 border-top border-warning text-danger fw-bold small rounded" style={{ background: '#fff8f1' }}>
                  <i className="fas fa-sticky-note me-1" /> Ghi chú: <span className="text-dark fw-normal">{reservation.note}</span>
                </div>
              )}
            </>
          ) : (
            <span className="text-muted">Không tìm thấy thông tin đặt bàn.</span>
          )}
        </div>
        <div className="d-grid gap-2">
          <BusyButton className="btn btn-primary btn-lg py-3 fw-800 rounded-4" onClick={onOpen}><i className="fas fa-sign-in-alt me-2" /> KHÁCH ĐẾN (MỞ BÀN)</BusyButton>
          <button type="button" className="btn btn-link text-danger text-decoration-none small" onClick={onCancel}>Hủy lượt đặt bàn này</button>
        </div>
      </div>
    </Modal>
  );
}
