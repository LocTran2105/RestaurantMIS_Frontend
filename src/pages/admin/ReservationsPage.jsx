import { useState } from 'react';
import FormModal, { Field } from '../../components/admin/FormModal.jsx';
import { FilterDate, ListTable, PageHeader, RefreshButton, SearchBox } from '../../components/admin/ListTools.jsx';
import { StatusBadge } from '../../components/common/Status.jsx';
import { useTopic } from '../../contexts/StompContext.jsx';
import { useAsyncData } from '../../hooks/useAsyncData.js';
import { usePagedList } from '../../hooks/usePagedList.js';
import { reservationApi, tableApi } from '../../services/adminService.js';
import { formatTimeDate } from '../../utils/format.js';
import { RESERVATION_STATUS } from '../../utils/labels.js';

const NO_FILTERS = { keyword: '', date: '' };
const COLUMNS = [['Mã Đặt', 'ps-4'], ['Khách hàng'], ['Liên hệ'], ['Số khách'], ['Thời gian đặt'], ['Trạng thái & Bàn'], ['Hành động', 'text-end pe-4']];
const REJECT_REASONS = [
  ['Rất tiếc, nhà hàng đã hết bàn trống trong khung giờ bạn chọn.', 'Hết bàn trong khung giờ này'],
  ['Rất tiếc, nhà hàng có sự kiện đột xuất nên không thể phục vụ.', 'Sự kiện đột xuất / Đóng cửa'],
  ['Rất tiếc, số lượng khách vượt quá sức chứa tối đa của nhà hàng hiện tại.', 'Số lượng khách quá đông'],
  ['other', 'Lý do khác (Nhập chi tiết bên dưới)'],
];

export default function ReservationsPage() {
  const list = usePagedList(reservationApi.list, NO_FILTERS);
  const [accepting, setAccepting] = useState(null);
  const [rejecting, setRejecting] = useState(null);
  useTopic('/topic/admin', list.reload);
  useTopic('/topic/tables', list.reload);

  const finish = () => {
    setAccepting(null);
    setRejecting(null);
    list.reload();
  };

  return (
    <>
      <PageHeader title="Quản lý đặt bàn" text="Duyệt và sắp xếp bàn cho khách">
        <RefreshButton onClick={list.reset} />
        <FilterDate list={list} name="date" />
        <SearchBox list={list} placeholder="Tên khách hàng..." />
        <span className="badge bg-primary rounded-pill px-3 py-2 ms-2 shadow-sm">{list.totalElements} yêu cầu</span>
      </PageHeader>

      <ListTable
        list={list}
        columns={COLUMNS}
        emptyText="Không có yêu cầu đặt bàn nào phù hợp."
        renderRow={(reservation) => (
          <tr key={reservation.reservationId}>
            <td className="ps-4 fw-bold">#RES-{reservation.reservationId}</td>
            <td>
              <div className="fw-bold">{reservation.customerName}</div>
              <div className="small text-muted">{reservation.email}</div>
              {reservation.note && <div className="small text-muted"><i className="fas fa-sticky-note me-1" />{reservation.note}</div>}
            </td>
            <td>{reservation.phone}</td>
            <td><span className="badge bg-light text-dark border"><i className="fas fa-users me-1" /> {reservation.guestCount}</span></td>
            <td>{formatTimeDate(reservation.reservationTime)}</td>
            <td>
              <StatusBadge status={RESERVATION_STATUS[reservation.status]} />
              {reservation.table && <div className="mt-1 small fw-bold text-primary"><i className="fas fa-table me-1" />{reservation.table.tableName}</div>}
            </td>
            <td className="text-end pe-4 text-nowrap">
              {reservation.status === 'PENDING' && (
                <>
                  <button type="button" className="btn btn-sm btn-success shadow-sm" onClick={() => setAccepting(reservation)}><i className="fas fa-check" /> Duyệt</button>
                  <button type="button" className="btn btn-sm btn-danger shadow-sm ms-1" onClick={() => setRejecting(reservation)}><i className="fas fa-times" /> Từ chối</button>
                </>
              )}
            </td>
          </tr>
        )}
      />

      {accepting && <AcceptForm reservation={accepting} onDone={finish} onClose={() => setAccepting(null)} />}
      {rejecting && <RejectForm reservation={rejecting} onDone={finish} onClose={() => setRejecting(null)} />}
    </>
  );
}

function AcceptForm({ reservation, onDone, onClose }) {
  const { data: tables, error, reload } = useAsyncData(tableApi.all);
  useTopic('/topic/tables', reload);

  const handleSubmit = async ({ tableId }) => {
    try {
      await reservationApi.accept({ reservationId: reservation.reservationId, tableId });
    } catch (e) {
      reload(); // Bàn có thể vừa bị người khác lấy, cập nhật lại danh sách
      throw e;
    }
    onDone();
  };

  return (
    <FormModal title={`Chọn bàn cho ${reservation.customerName} (${reservation.guestCount} khách)`} submitText="Xác nhận & Gửi Mail" onSubmit={handleSubmit} onClose={onClose}>
      {error && <div className="alert alert-warning small py-2">{error.message}</div>}
      <Field label="Chọn bàn ghép cho khách" name="tableId" as="select" defaultValue="" key={tables ? 'ready' : 'loading'} required>
        <option value="">{tables ? '-- Vui lòng chọn một bàn --' : 'Đang tải danh sách bàn...'}</option>
        {tables?.map((table) => (
          <option key={table.tableId} value={table.tableId} disabled={table.status !== 'EMPTY'}>
            {table.tableName} ({table.capacity} người){table.status !== 'EMPTY' && ' - Đã có người/đặt trước'}
          </option>
        ))}
      </Field>
    </FormModal>
  );
}

function RejectForm({ reservation, onDone, onClose }) {
  const [reason, setReason] = useState(REJECT_REASONS[0][0]);

  const handleSubmit = async (data) => {
    const finalReason = reason === 'other' ? data.customReason.trim() : reason;
    if (!finalReason) throw new Error('Vui lòng nhập lý do từ chối cụ thể để gửi cho khách!');
    await reservationApi.reject({ reservationId: reservation.reservationId, reason: finalReason });
    onDone();
  };

  return (
    <FormModal title={`Từ chối đặt bàn của ${reservation.customerName}`} submitText="Từ chối & Gửi Mail" onSubmit={handleSubmit} onClose={onClose}>
      <Field label="Chọn lý do từ chối" name="reason" as="select" value={reason} onChange={(event) => setReason(event.target.value)}>
        {REJECT_REASONS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
      </Field>
      {reason === 'other' && <Field label="Lý do chi tiết" name="customReason" as="textarea" rows="3" maxLength={500} placeholder="Nhập chi tiết lý do gửi cho khách..." required />}
      <p className="small text-muted mb-0"><i className="fas fa-info-circle me-1" />Hệ thống sẽ tự động gửi email từ chối kèm lý do này cho khách hàng.</p>
    </FormModal>
  );
}
