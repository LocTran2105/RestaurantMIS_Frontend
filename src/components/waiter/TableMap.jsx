import { LoadError, Loading } from '../common/Status.jsx';

const STYLES = {
  EMPTY: { card: 'bg-success text-white', icon: 'fa-check-circle', label: 'Sẵn sàng' },
  OCCUPIED: { card: 'bg-danger text-white', icon: 'fa-utensils', label: 'Đang dùng' },
  RESERVED: { card: 'bg-warning text-dark', icon: 'fa-clock', label: 'Đã đặt trước' },
};

export default function TableMap({ tables, onSelect }) {
  const { data, error, reload, query, search } = tables;
  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
        <div>
          <h3 className="fw-bold text-dark mb-1">Sơ đồ bàn trực quan</h3>
          <div className="d-flex gap-3 mt-2">
            {[['success', 'Trống'], ['danger', 'Có khách'], ['warning', 'Đã đặt']].map(([color, label]) => (
              <div className="small d-flex align-items-center" key={color}><span className={`badge bg-${color} me-2`}>&nbsp;</span> {label}</div>
            ))}
          </div>
        </div>

        <form
          className="d-flex align-items-center gap-2 flex-wrap"
          onSubmit={(event) => {
            event.preventDefault();
            search({ keyword: new FormData(event.currentTarget).get('keyword').trim() });
          }}
        >
          <select className="form-select rounded-pill shadow-sm border" style={{ width: 150 }} aria-label="Lọc trạng thái bàn" value={query.status} onChange={(event) => search({ status: event.target.value })}>
            <option value="">Tất cả bàn</option>
            <option value="EMPTY">Sẵn sàng</option>
            <option value="OCCUPIED">Có khách</option>
            <option value="RESERVED">Đã đặt</option>
          </select>
          <div className="input-group bg-white rounded-pill shadow-sm border overflow-hidden" style={{ width: 220 }}>
            <span className="input-group-text bg-white border-0 text-muted ps-3"><i className="fas fa-search" /></span>
            <input type="text" name="keyword" className="form-control border-0 shadow-none bg-white" placeholder="Mã, tên bàn..." aria-label="Tìm bàn" />
          </div>
          <button type="submit" className="btn btn-primary rounded-pill px-3 shadow-sm">Tìm</button>
        </form>
      </div>

      {error && <LoadError error={error} onRetry={reload} />}
      {!data && !error && <Loading />}
      {data?.length === 0 && <p className="text-center text-muted py-5">Không tìm thấy bàn nào phù hợp.</p>}
      <div className="row row-cols-2 row-cols-md-3 row-cols-lg-5 g-4">
        {data?.map((table) => {
          const style = STYLES[table.status];
          return (
            <div className="col" key={table.tableId}>
              <button type="button" className={`card border-0 shadow-sm text-center align-items-center p-4 h-100 w-100 card-table ${style.card}`} onClick={() => onSelect(table)}>
                {table.hasPendingPayment && <span className="pending-dot" title="Khách yêu cầu thanh toán" />}
                <i className={`fas ${style.icon} fa-2x mb-2 opacity-50`} />
                <h4 className="fw-bold mb-1">{table.tableName}</h4>
                <span className="d-inline-block border border-2 rounded-pill px-2 py-1 mb-2" style={{ fontSize: '0.75rem', fontWeight: 800, borderColor: 'currentColor', opacity: 0.8 }}>MÃ: {table.tableCode}</span>
                <span className="small opacity-75">{table.capacity} chỗ</span>
                <span className="mt-2 small fw-800 text-uppercase">{table.hasPendingPayment ? 'Chờ thanh toán' : style.label}</span>
              </button>
            </div>
          );
        })}
      </div>
    </>
  );
}
