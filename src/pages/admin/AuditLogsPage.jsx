import { useState } from 'react';
import { FilterDate, ListTable, PageHeader, RefreshButton } from '../../components/admin/ListTools.jsx';
import Modal from '../../components/common/Modal.jsx';
import { usePagedList } from '../../hooks/usePagedList.js';
import { getAuditLogs } from '../../services/adminService.js';
import { auditAction, auditDiff, auditTable } from '../../utils/audit.js';
import { formatDate, formatTimeWithSeconds } from '../../utils/format.js';
import { ROLE_LABELS } from '../../utils/labels.js';

const NO_FILTERS = { date: '' };
/** Các hành động không có dữ liệu trước / sau để so sánh. */
const NOTES = {
  CHANGE_PASSWORD: 'Mật khẩu đã được đổi. Để an toàn, nhật ký không lưu mật khẩu.',
  RESET_PASSWORD: 'Mật khẩu đã được đặt lại bằng liên kết gửi qua email. Để an toàn, nhật ký không lưu mật khẩu.',
  LOGIN: 'Đăng nhập thành công.',
};
const PRE_LINE = { whiteSpace: 'pre-line' };
const COLUMNS = [['Thời gian', 'ps-4'], ['Nhân viên'], ['Hành động'], ['Đối tượng (ID)'], ['', 'text-end pe-4']];

function ActionBadge({ action }) {
  const [label, color] = auditAction(action);
  return <span className={`badge rounded-pill px-3 bg-${color}-subtle text-${color === 'warning' ? 'warning-emphasis' : color}`}>{label}</span>;
}

/** Bảng so sánh trước / sau. Thêm mới và xóa chỉ có một cột vì không có gì để so. */
function ChangeTable({ log }) {
  if (NOTES[log.action]) return <p className="mb-0">{NOTES[log.action]}</p>;
  const { rows, hasOld, hasNew, changed } = auditDiff(log);
  if (rows.length === 0) return <p className="mb-0">Bản ghi này không có dữ liệu chi tiết.</p>;
  const compare = hasOld && hasNew;

  return (
    <>
      {compare && !changed && <div className="alert alert-secondary small py-2">Không có khác biệt nào giữa trước và sau được ghi lại.</div>}
      <div className="table-responsive">
        <table className="table align-middle mb-0">
          <thead className="small text-uppercase">
            <tr>
              <th>Thông tin</th>
              {hasOld && <th>{hasNew ? 'Trước khi đổi' : 'Dữ liệu đã xóa'}</th>}
              {hasNew && <th>{hasOld ? 'Sau khi đổi' : 'Dữ liệu mới'}</th>}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const cell = `${row.changed ? 'fw-bold' : ''} text-break`;
              return (
                <tr key={row.field} className={row.changed ? 'table-warning' : ''}>
                  <td className="small">{row.label}</td>
                  {hasOld && <td className={cell} style={PRE_LINE}>{row.old}</td>}
                  {hasNew && <td className={cell} style={PRE_LINE}>{row.current}</td>}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}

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
            <td><ActionBadge action={log.action} /></td>
            <td>
              <span className="text-dark fw-medium">{auditTable(log.tableName)}</span> <span className="text-muted small">(ID: {log.recordId})</span>
            </td>
            <td className="text-end pe-4">
              <button type="button" className="btn btn-sm btn-light border rounded-pill px-3 text-nowrap" onClick={() => setSelected(log)}>
                <i className="fas fa-search-plus me-1" /> Chi tiết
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
            <p className="small mb-3">
              <ActionBadge action={selected.action} /> <strong className="ms-1">{auditTable(selected.tableName)} (ID: {selected.recordId})</strong>
              {' '}bởi {selected.user?.fullName ?? 'Không rõ'} lúc {formatTimeWithSeconds(selected.createdAt)} {formatDate(selected.createdAt)}
            </p>
            <ChangeTable log={selected} />
          </div>
          <div className="modal-footer border-0">
            <button type="button" className="btn btn-dark w-100 rounded-pill fw-bold" onClick={close}>ĐÓNG</button>
          </div>
        </Modal>
      )}
    </>
  );
}
