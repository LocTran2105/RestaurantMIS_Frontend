import { useState } from 'react';
import FormModal, { Field } from '../../components/admin/FormModal.jsx';
import { AddButton, FilterSelect, ListTable, PageHeader, RefreshButton, RowActions, SearchBox } from '../../components/admin/ListTools.jsx';
import Modal from '../../components/common/Modal.jsx';
import { StatusBadge } from '../../components/common/Status.jsx';
import { useTopic } from '../../contexts/StompContext.jsx';
import { useCrudPage } from '../../hooks/useCrudPage.js';
import { usePagedList } from '../../hooks/usePagedList.js';
import { tableApi } from '../../services/adminService.js';
import { formatTimeDate } from '../../utils/format.js';
import { TABLE_STATUS } from '../../utils/labels.js';
import { REQUIRED_TEXT } from '../../utils/validation.js';

const NO_FILTERS = { keyword: '', status: '', capacity: '' };
const COLUMNS = [['Tên bàn / Mã', 'ps-4'], ['Khu vực'], ['Sức chứa'], ['Trạng thái'], ['Thao tác', 'text-end pe-4']];
const STATUS_OPTIONS = Object.entries(TABLE_STATUS).map(([value, [label]]) => [value, label]);

export default function TablesPage() {
  const list = usePagedList(tableApi.list, NO_FILTERS);
  const page = useCrudPage(tableApi, list);
  const { editing } = page;
  const [reservation, setReservation] = useState(null);
  useTopic('/topic/tables', list.reload);

  const viewReservation = async (tableId) => {
    try {
      const data = await tableApi.getReservation(tableId);
      if (data) setReservation(data);
      else page.notify('warning', 'Thông báo', 'Không tìm thấy thông tin đặt bàn!');
    } catch (error) {
      page.notify('warning', 'Không thể lấy dữ liệu khách', error.message);
    }
  };

  return (
    <>
      <PageHeader title="Quản lý sơ đồ bàn" text="Quản lý vị trí, sức chứa và mã bàn">
        <RefreshButton onClick={list.reset} />
        <FilterSelect list={list} name="status" options={STATUS_OPTIONS} />
        <input
          type="number"
          min="1"
          className="form-control rounded-pill shadow-sm border"
          style={{ width: 120 }}
          placeholder="Số người"
          aria-label="Số người"
          value={list.filters.capacity}
          onChange={(event) => list.setFilter('capacity', event.target.value)}
          onKeyDown={(event) => event.key === 'Enter' && list.search()}
        />
        <SearchBox list={list} placeholder="Mã bàn" width={200} />
        <AddButton onClick={page.openCreate}>Thêm bàn</AddButton>
      </PageHeader>

      <ListTable
        list={list}
        columns={COLUMNS}
        emptyText="Không tìm thấy kết quả. Vui lòng thử lại với từ khóa hoặc bộ lọc khác."
        renderRow={(table) => (
          <tr key={table.tableId}>
            <td className="ps-4">
              <div className="fw-bold text-dark">{table.tableName}</div>
              <div className="text-muted small">{table.tableCode}</div>
            </td>
            <td>{table.zone}</td>
            <td><i className="fas fa-users me-2 text-muted" />{table.capacity} người</td>
            <td><StatusBadge status={TABLE_STATUS[table.status]} /></td>
            <td className="text-end pe-4 text-nowrap">
              {table.status === 'RESERVED' && (
                <button type="button" className="btn btn-sm btn-info text-white me-1" title="Xem thông tin khách" onClick={() => viewReservation(table.tableId)}>
                  <i className="fas fa-eye" /> Khách
                </button>
              )}
              <RowActions
                onEdit={() => page.openEdit(table.tableId)}
                onDelete={() => page.askDelete(table.tableId, `${table.tableName} sẽ bị xóa vĩnh viễn khỏi hệ thống.`, 'Không thể xóa bàn này vì đã có hóa đơn hoặc lượt đặt bàn liên quan!')}
              />
            </td>
          </tr>
        )}
      />

      {editing && (
        <FormModal
          title={editing.tableId ? 'Cập nhật bàn ăn' : 'Thêm bàn mới'}
          submitText="Lưu"
          onClose={page.closeForm}
          onSubmit={(data) => page.save({ ...data, tableId: editing.tableId, tableCode: data.tableCode.trim() })}
        >
          <div className="row">
            <Field className="col-md-6 mb-3" label="Tên bàn" name="tableName" defaultValue={editing.tableName} maxLength={20} {...REQUIRED_TEXT} />
            <Field className="col-md-6 mb-3" label="Mã bàn (Code)" name="tableCode" defaultValue={editing.tableCode} maxLength={10} {...REQUIRED_TEXT} />
            <Field className="col-md-6 mb-3" label="Sức chứa" name="capacity" type="number" min="1" max="100" defaultValue={editing.capacity ?? 4} required />
            <Field className="col-md-6 mb-3" label="Khu vực" name="zone" defaultValue={editing.zone ?? ''} maxLength={50} />
          </div>
          <div className="small fw-bold text-secondary">
            Trạng thái hiện tại <span className="text-danger fw-normal">(Hệ thống tự động)</span>:{' '}
            <StatusBadge status={TABLE_STATUS[editing.status ?? 'EMPTY']} />
          </div>
        </FormModal>
      )}

      {reservation && (
        <Modal dialogClassName="modal-dialog-centered" contentStyle={{ borderRadius: 20 }} onClose={() => setReservation(null)}>
          <div className="modal-header bg-info text-white border-0">
            <h5 className="modal-title fw-bold"><i className="fas fa-info-circle me-2" />Thông tin đặt bàn</h5>
            <button type="button" className="btn-close btn-close-white" aria-label="Đóng" onClick={() => setReservation(null)} />
          </div>
          <div className="modal-body px-4">
            {[
              ['Khách hàng', reservation.customerName],
              ['Số điện thoại', reservation.phone],
              ['Email', reservation.email || 'Không có'],
              ['Thời gian đến', formatTimeDate(reservation.reservationTime)],
              ['Số lượng khách', `${reservation.guestCount} người`],
              ['Ghi chú', reservation.note || 'Không có'],
            ].map(([label, value]) => (
              <div key={label} className="mb-3 border-bottom pb-2"><strong>{label}:</strong> {value}</div>
            ))}
          </div>
        </Modal>
      )}
      {page.dialogs}
    </>
  );
}
