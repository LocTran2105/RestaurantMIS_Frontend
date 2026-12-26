import { useState } from 'react';
import { FilterDate, ListTable, PageHeader, RefreshButton } from '../../components/admin/ListTools.jsx';
import Modal from '../../components/common/Modal.jsx';
import { usePagedList } from '../../hooks/usePagedList.js';
import { getAuditLogs } from '../../services/adminService.js';
import { formatDate, formatTimeWithSeconds } from '../../utils/format.js';
import { ROLE_LABELS } from '../../utils/labels.js';

const NO_FILTERS = { date: '' };
const COLUMNS = [['Thời gian', 'ps-4'], ['Nhân viên'], ['Hành động'], ['Đối tượng (ID)'], ['Chi tiết', 'text-end pe-4']];

const actionColor = (action = '') => {
  if (/XÓA|DELETE|CANCEL/.test(action)) return 'danger';
  if (/THANH TOÁN|PAY/.test(action)) return 'success';
  return 'primary';
};

const prettyJson = (raw, emptyText) => {
  if (!raw) return emptyText;
  try {
    return JSON.stringify(JSON.parse(raw), null, 4);
  } catch {
    return raw;
  }
};

export default function AuditLogsPage() {
  const list = usePagedList(getAuditLogs, NO_FILTERS);
  const [selected, setSelected] = useState(null);
  const close = () => setSelected(null);

  return (
    <>
      <PageHeader title="Nhật ký hệ thống" text="Theo dõi mọi thay đổi dữ liệu nhạy cảm">
        <FilterDate list={list} name="date" />
        <RefreshButton onClick={list.reset} />
        <div className="badge bg-dark rounded-pill px-3 py-2 shadow-sm ms-2"><i className="fas fa-shield-alt me-1" /> Đang giám sát</div>
      </PageHeader>

      <ListTable
        list={list}
        columns={COLUMNS}
        emptyText="Chưa có bản ghi nhật ký nào."
        paginationClassName="audit-pagination"
        renderRow={(log) => (
          <tr key={log.logId}>
            <td className="ps-4">
              <div className="fw-bold text-dark">{formatTimeWithSeconds(log.createdAt)}</div>
              <div className="small text-muted">{formatDate(log.createdAt)}</div>
            </td>
            <td>
              <div className="d-flex align-items-center">
                <div className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center me-2 flex-shrink-0" style={{ width: 32, height: 32, fontSize: 12 }}>
                  {log.user?.fullName?.[0] ?? '?'}
                </div>
                <div>
                  <div className="fw-bold">{log.user?.fullName ?? 'Không rõ'}</div>
                  <div className="small text-muted">{ROLE_LABELS[log.user?.role]}</div>
                </div>
              </div>
            </td>
            <td><span className={`badge rounded-pill px-3 bg-${actionColor(log.action)}-subtle text-${actionColor(log.action)}`}>{log.action}</span></td>
            <td>
              <span className="text-dark fw-medium">{log.tableName}</span> <span className="text-muted small">(ID: {log.recordId})</span>
            </td>
            <td className="text-end pe-4">
              <button type="button" className="btn btn-sm btn-light border rounded-pill px-3 text-nowrap" onClick={() => setSelected(log)}>
                <i className="fas fa-search-plus me-1" /> So sánh
              </button>
            </td>
          </tr>
        )}
      />

      {selected && (
        <Modal dialogClassName="modal-lg modal-dialog-centered modal-dialog-scrollable" contentStyle={{ borderRadius: 20 }} onClose={close}>
          <div className="modal-header border-0 pb-0">
            <h5 className="modal-title fw-bold text-dark"><i className="fas fa-history me-2 text-primary" />Chi tiết thay đổi</h5>
            <button type="button" className="btn-close" aria-label="Đóng" onClick={close} />
          </div>
          <div className="modal-body p-4">
            <p className="small text-muted mb-3">Hành động: <strong className="text-primary">{selected.action}</strong></p>
            <div className="row g-3">
              {[
                ['Trước khi đổi', 'fa-undo', 'danger', prettyJson(selected.oldValue, '--- (Không có dữ liệu) ---')],
                ['Sau khi đổi', 'fa-redo', 'success', prettyJson(selected.newValue, '--- (Dữ liệu bị xóa) ---')],
              ].map(([title, icon, color, content]) => (
                <div className="col-md-6" key={title}>
                  <div className="p-3 bg-light rounded-4 border h-100">
                    <h6 className={`fw-bold text-${color} border-bottom pb-2 mb-3`}><i className={`fas ${icon} me-1`} /> {title}</h6>
                    <pre className="small mb-0 text-dark" style={{ whiteSpace: 'pre-wrap', fontFamily: "'Consolas', monospace" }}>{content}</pre>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="modal-footer border-0">
            <button type="button" className="btn btn-dark w-100 rounded-pill fw-bold" onClick={close}>ĐÓNG</button>
          </div>
        </Modal>
      )}
    </>
  );
}
