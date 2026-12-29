import { LoadError, Loading } from '../common/Status.jsx';
import Pagination from '../common/Pagination.jsx';

export function PageHeader({ title, text, children }) {
  return (
    <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
      <div>
        <h3 className="fw-bold text-dark mb-1">{title}</h3>
        <p className="text-muted small mb-0">{text}</p>
      </div>
      <div className="d-flex align-items-center gap-2 flex-wrap">{children}</div>
    </div>
  );
}

export function RefreshButton({ onClick }) {
  return (
    <button type="button" className="btn btn-light shadow-sm rounded-pill px-3 border" onClick={onClick} title="Làm mới" aria-label="Làm mới">
      <i className="fas fa-sync-alt text-secondary" />
    </button>
  );
}

export function AddButton({ icon = 'fa-plus', onClick, children }) {
  return (
    <button type="button" className="btn btn-primary shadow-sm rounded-pill px-4 text-nowrap" onClick={onClick}>
      <i className={`fas ${icon} me-2`} /> {children}
    </button>
  );
}

export function SearchBox({ list, placeholder, width = 250 }) {
  return (
    <form
      className="input-group bg-white rounded-pill shadow-sm border overflow-hidden"
      style={{ width }}
      onSubmit={(event) => {
        event.preventDefault();
        list.search({ keyword: list.filters.keyword.trim() });
      }}
    >
      <span className="input-group-text bg-white border-0 text-muted ps-3"><i className="fas fa-search" /></span>
      <input
        type="text"
        className="form-control border-0 shadow-none bg-white"
        placeholder={placeholder}
        aria-label={placeholder}
        value={list.filters.keyword}
        onChange={(event) => list.setFilter('keyword', event.target.value)}
      />
      <button type="submit" className="btn btn-white border-0 text-primary fw-bold pe-3">Tìm</button>
    </form>
  );
}

/** Ô chọn áp dụng bộ lọc ngay khi đổi. options: [[value, label]] */
export function FilterSelect({ list, name, options, allLabel = 'Tất cả', width = 150 }) {
  return (
    <select
      className="form-select rounded-pill shadow-sm border"
      style={{ width }}
      aria-label={allLabel}
      value={list.filters[name]}
      onChange={(event) => list.search({ [name]: event.target.value })}
    >
      <option value="">{allLabel}</option>
      {options.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
    </select>
  );
}

export function FilterDate({ list, name, width = 160 }) {
  return (
    <input
      type="date"
      className="form-control rounded-pill shadow-sm border text-muted fw-bold"
      style={{ width }}
      aria-label="Lọc theo ngày"
      value={list.filters[name]}
      onChange={(event) => list.search({ [name]: event.target.value })}
    />
  );
}

/** Bảng + phân trang + trạng thái tải / lỗi / rỗng. columns: [tiêu đề, className?] */
export function ListTable({ list, columns, emptyText, renderRow, paginationClassName }) {
  return (
    <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
      <div className="card-body p-0">
        {list.error && <LoadError error={list.error} onRetry={list.reload} />}
        {!list.loaded && !list.error && <Loading />}
        {list.loaded && !list.error && (
          <table className={`table table-hover align-middle mb-0 ${list.loading ? 'opacity-50' : ''}`}>
            <thead className="bg-light text-secondary small text-uppercase">
              <tr>
                {columns.map(([label, className = '']) => <th key={label} className={`py-3 ${className}`}>{label}</th>)}
              </tr>
            </thead>
            <tbody>
              {list.rows.map(renderRow)}
              {list.rows.length === 0 && (
                <tr>
                  <td colSpan={columns.length} className="text-center py-5 text-muted">
                    <i className="fas fa-search fa-2x mb-3 opacity-50" />
                    <p className="mb-0">{emptyText}</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>
      <Pagination page={list.page} totalPages={list.totalPages} onChange={list.goToPage} className={paginationClassName} />
    </div>
  );
}

/** children: nút riêng của từng trang, nằm giữa Sửa và Xóa. Bỏ onDelete thì không có nút Xóa. */
export function RowActions({ onEdit, onDelete, children }) {
  return (
    <>
      <button type="button" className="btn btn-sm btn-light text-primary border me-1" onClick={onEdit} title="Sửa" aria-label="Sửa">
        <i className="fas fa-edit" />
      </button>
      {children}
      {onDelete && (
        <button type="button" className="btn btn-sm btn-light text-danger border" onClick={onDelete} title="Xóa" aria-label="Xóa">
          <i className="fas fa-trash" />
        </button>
      )}
    </>
  );
}
