import { useState } from 'react';
import Modal from './Modal.jsx';

const NOTICE_ICONS = {
  success: 'fa-check-circle text-success',
  warning: 'fa-exclamation-triangle text-warning',
  danger: 'fa-exclamation-circle text-danger',
};
const DIALOG = { dialogClassName: 'modal-dialog-centered modal-sm', contentClassName: 'p-4 text-center', contentStyle: { borderRadius: 25 } };

export function NoticeDialog({ type = 'warning', title, message, onClose }) {
  return (
    <Modal {...DIALOG} zIndex={1080} onClose={onClose}>
      <div className="mb-3">
        <i className={`fas ${NOTICE_ICONS[type]}`} style={{ fontSize: '3.5rem' }} />
      </div>
      <h4 className="fw-bold">{title}</h4>
      <p className="text-muted small">{message}</p>
      <button type="button" className="btn btn-dark w-100 rounded-pill fw-bold" onClick={onClose}>
        {type === 'success' ? 'ĐÓNG' : 'ĐÃ HIỂU'}
      </button>
    </Modal>
  );
}

/** onConfirm có thể là async; nút bị khóa trong lúc chờ để tránh bấm hai lần. */
export function ConfirmDialog({
  title,
  message,
  icon = 'fa-question-circle text-primary',
  confirmText = 'Đồng ý',
  confirmClass = 'btn-primary',
  onConfirm,
  onClose,
}) {
  const [busy, setBusy] = useState(false);

  const handleConfirm = async () => {
    setBusy(true);
    try {
      await onConfirm();
    } finally {
      onClose();
    }
  };

  return (
    <Modal {...DIALOG} zIndex={1070} onClose={busy ? undefined : onClose}>
      <div className="mb-3">
        <i className={`fas ${icon}`} style={{ fontSize: '3.5rem' }} />
      </div>
      <h4 className="fw-bold">{title}</h4>
      <p className="text-muted small mb-0">{message}</p>
      <div className="d-flex gap-2 w-100 mt-4">
        <button type="button" className={`btn ${confirmClass} w-50 rounded-pill fw-bold`} disabled={busy} onClick={handleConfirm}>
          {busy ? <i className="fas fa-spinner fa-spin" /> : confirmText}
        </button>
        <button type="button" className="btn btn-light border w-50 rounded-pill fw-bold" disabled={busy} onClick={onClose}>
          Hủy
        </button>
      </div>
    </Modal>
  );
}
