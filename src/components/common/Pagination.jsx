export default function Pagination({ page, totalPages, onChange, className = '' }) {
  if (totalPages <= 1) return null;

  const item = (target, content, { disabled = false, active = false, label } = {}) => (
    <li key={label ?? target} className={`page-item mx-1 ${disabled ? 'disabled' : ''} ${active ? 'active' : ''}`}>
      <button
        type="button"
        className={`page-link shadow-none ${label ? '' : 'rounded-circle'}`}
        aria-label={label}
        disabled={disabled}
        onClick={() => onChange(target)}
      >
        {content}
      </button>
    </li>
  );

  return (
    <div className={`card-footer bg-white border-top py-3 ${className}`}>
      <ul className="pagination pagination-sm justify-content-center flex-wrap mb-0">
        {item(page - 1, <i className="fas fa-chevron-left" />, { disabled: page === 0, label: 'Trang trước' })}
        {Array.from({ length: totalPages }, (_, i) => item(i, i + 1, { active: i === page }))}
        {item(page + 1, <i className="fas fa-chevron-right" />, { disabled: page >= totalPages - 1, label: 'Trang sau' })}
      </ul>
    </div>
  );
}
