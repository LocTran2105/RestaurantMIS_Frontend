export function Loading({ text = 'Đang tải dữ liệu...' }) {
  return (
    <div className="text-center py-5 text-muted w-100">
      <i className="fas fa-spinner fa-spin fa-2x" />
      <p className="mt-2 mb-0 fw-bold">{text}</p>
    </div>
  );
}

export function LoadError({ error, onRetry }) {
  return (
    <div className="text-center py-5 text-muted w-100" role="alert">
      <i className="fas fa-exclamation-triangle fa-2x text-warning mb-3" />
      <p className="mb-3">{error.message}</p>
      {onRetry && (
        <button type="button" className="btn btn-outline-secondary btn-sm rounded-pill px-4" onClick={onRetry}>
          Thử lại
        </button>
      )}
    </div>
  );
}

/** Nhãn trạng thái dạng ['Trống', 'success'] trong utils/labels.js */
export function StatusBadge({ status: [label, color] }) {
  return (
    <span className={`badge rounded-pill bg-${color}-subtle text-${color} border border-${color}-subtle px-3`}>{label}</span>
  );
}
