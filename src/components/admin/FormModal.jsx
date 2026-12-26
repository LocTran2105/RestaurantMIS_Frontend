import { useState } from 'react';
import Modal from '../common/Modal.jsx';

/**
 * Khung form thêm / sửa. onSubmit nhận dữ liệu form, ném lỗi thì thông báo hiện ngay trong form
 * và dữ liệu đang nhập được giữ nguyên.
 */
export default function FormModal({ title, submitText = 'Lưu lại', onSubmit, onClose, children }) {
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    setSaving(true);
    setError(null);
    try {
      await onSubmit(data);
    } catch (e) {
      setError(e.message);
      setSaving(false);
    }
  };

  return (
    <Modal dialogClassName="modal-dialog-centered" onClose={onClose}>
      <form onSubmit={handleSubmit}>
        <div className="modal-header border-0 pb-0">
          <h5 className="modal-title fw-bold">{title}</h5>
          <button type="button" className="btn-close" aria-label="Đóng" onClick={onClose} />
        </div>
        <div className="modal-body px-4">
          {error && <div className="alert alert-danger small py-2" role="alert">{error}</div>}
          {children}
        </div>
        <div className="modal-footer border-0 pt-0 pb-4 justify-content-center">
          <button type="submit" className="btn btn-primary px-5 fw-bold shadow-sm" disabled={saving}>
            {saving ? <><i className="fas fa-spinner fa-spin me-2" />Đang lưu</> : submitText}
          </button>
          <button type="button" className="btn btn-light px-4" onClick={onClose}>Hủy</button>
        </div>
      </form>
    </Modal>
  );
}

export function Field({ label, name, as: Tag = 'input', className = 'mb-3', children, ...props }) {
  return (
    <div className={className}>
      <label className="form-label small fw-bold text-secondary" htmlFor={`field-${name}`}>{label}</label>
      <Tag id={`field-${name}`} name={name} className={`${Tag === 'select' ? 'form-select' : 'form-control'} bg-light border-0`} {...props}>
        {children}
      </Tag>
    </div>
  );
}

/** Checkbox không được chọn sẽ không có trong FormData, nên nơi dùng đọc bằng `name in data`. */
export function Switch({ label, name, defaultChecked }) {
  return (
    <div className="form-check form-switch mt-3">
      <input id={`field-${name}`} className="form-check-input shadow-none" type="checkbox" name={name} defaultChecked={defaultChecked} />
      <label className="form-check-label fw-medium ms-2" htmlFor={`field-${name}`}>{label}</label>
    </div>
  );
}
