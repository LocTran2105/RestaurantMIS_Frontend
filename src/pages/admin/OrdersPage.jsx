import { useCallback, useState } from 'react';
import FormModal, { Field } from '../../components/admin/FormModal.jsx';
import { AddButton, FilterDate, FilterSelect, ListTable, PageHeader, RefreshButton, SearchBox } from '../../components/admin/ListTools.jsx';
import Modal from '../../components/common/Modal.jsx';
import { LoadError, Loading, StatusBadge } from '../../components/common/Status.jsx';
import { useAsyncData } from '../../hooks/useAsyncData.js';
import { useDialogs } from '../../hooks/useDialogs.jsx';
import { usePagedList } from '../../hooks/usePagedList.js';
import { orderApi, tableApi } from '../../services/adminService.js';
import { discountOptions } from '../../utils/discount.js';
import { formatDateTime, formatMoney } from '../../utils/format.js';
import { ORDER_STATUS, PAYMENT_METHODS, TABLE_STATUS } from '../../utils/labels.js';
import { MAX_QUANTITY } from '../../utils/validation.js';

const NO_FILTERS = { keyword: '', status: '', date: '' };
const COLUMNS = [['Mã HĐ', 'ps-4'], ['Bàn / Khách hàng'], ['Thành tiền'], ['Ngày lập'], ['Trạng thái'], ['Thao tác', 'text-end pe-4']];
const STATUS_OPTIONS = Object.entries(ORDER_STATUS).map(([value, [label]]) => [value, label]);
const isOpen = (order) => order.status === 'OPEN' || order.status === 'PENDING_PAYMENT';

export default function OrdersPage() {
  const list = usePagedList(orderApi.list, NO_FILTERS);
  const { dialogs, notify, confirm } = useDialogs();
  const [creating, setCreating] = useState(false);
  const [viewing, setViewing] = useState(null);
  const [paying, setPaying] = useState(null);

  const askCancel = (order) =>
    confirm({
      title: 'Hủy hóa đơn',
      message: `Bạn có chắc chắn muốn hủy hóa đơn #${order.orderId} không? Hành động này sẽ giải phóng bàn.`,
      confirmText: 'Có',
      confirmClass: 'btn-danger',
      onConfirm: async () => {
        try {
          await orderApi.cancel(order.orderId);
          notify('success', 'Thành công', 'Đã hủy hóa đơn và giải phóng bàn!');
          list.reload();
        } catch (error) {
          notify('warning', 'Không thể hủy', error.message);
        }
      },
    });

  return (
    <>
      <PageHeader title="Quản lý hóa đơn" text="Lịch sử giao dịch và đơn hàng hiện tại">
        <FilterDate list={list} name="date" />
        <FilterSelect list={list} name="status" options={STATUS_OPTIONS} />
        <SearchBox list={list} placeholder="Tên khách" width={220} />
        <RefreshButton onClick={list.reset} />
        <AddButton onClick={() => setCreating(true)}>Tạo HĐ mới</AddButton>
      </PageHeader>

      <ListTable
        list={list}
        columns={COLUMNS}
        emptyText="Không tìm thấy hóa đơn nào phù hợp."
        renderRow={(order) => (
          <tr key={order.orderId}>
            <td className="ps-4 fw-bold text-primary">#{order.orderId}</td>
            <td>
              <div className="fw-bold">{order.table.tableName}</div>
              <div className="small text-muted">{order.customerName || 'Chưa quét menu'}</div>
            </td>
            <td>
              <div className="fw-bold text-dark">{formatMoney(order.totalAmount)}</div>
              {order.discount && <div className="small text-success"><i className="fas fa-tag" /> Giảm {order.discount.discountPercent}%</div>}
            </td>
            <td className="text-muted small">{formatDateTime(order.createdAt)}</td>
            <td><StatusBadge status={ORDER_STATUS[order.status]} /></td>
            <td className="text-end pe-4 text-nowrap">
              <button type="button" className="btn btn-sm btn-light border text-primary" onClick={() => setViewing(order)}><i className="fas fa-eye" /> Xem</button>
              {isOpen(order) && order.totalAmount > 0 && (
                <button type="button" className="btn btn-sm btn-success ms-1" onClick={() => setPaying(order)}><i className="fas fa-money-bill" /> T.Toán</button>
              )}
              {isOpen(order) && !order.totalAmount && (
                <button type="button" className="btn btn-sm btn-outline-danger ms-1" onClick={() => askCancel(order)}><i className="fas fa-times" /> Hủy HĐ</button>
              )}
            </td>
          </tr>
        )}
      />

      {creating && (
        <CreateOrderForm
          onClose={() => setCreating(false)}
          onDone={() => {
            setCreating(false);
            list.reload();
          }}
        />
      )}
      {viewing && <OrderDetails order={viewing} onChanged={list.reload} onClose={() => setViewing(null)} notify={notify} />}
      {paying && (
        <PaymentForm
          orderId={paying.orderId}
          onClose={() => setPaying(null)}
          onDone={() => {
            setPaying(null);
            notify('success', 'Tuyệt vời', 'Thanh toán hóa đơn thành công!');
            list.reload();
          }}
        />
      )}
      {dialogs}
    </>
  );
}

function CreateOrderForm({ onDone, onClose }) {
  const { data: tables, error, reload } = useAsyncData(tableApi.all);
  return (
    <FormModal
      title="Mở Hóa đơn mới"
      submitText="Tạo Hóa Đơn"
      onClose={onClose}
      onSubmit={async ({ tableId }) => {
        await orderApi.create(tableId);
        onDone();
      }}
    >
      {error && <LoadError error={error} onRetry={reload} />}
      <Field label="Chọn bàn phục vụ" name="tableId" as="select" defaultValue="" key={tables ? 'ready' : 'loading'} required>
        <option value="">{tables ? '-- Chọn bàn trống --' : 'Đang tải danh sách bàn...'}</option>
        {tables?.map((table) => (
          <option key={table.tableId} value={table.tableId} disabled={table.status !== 'EMPTY'}>
            {table.tableName} ({TABLE_STATUS[table.status][0]})
          </option>
        ))}
      </Field>
    </FormModal>
  );
}

function PaymentForm({ orderId, onDone, onClose }) {
  // Tải lại hóa đơn khi mở: danh sách có thể đã cũ so với món và mã giảm giá phục vụ vừa cập nhật
  const load = useCallback(() => Promise.all([orderApi.get(orderId), orderApi.activeDiscounts()]), [orderId]);
  const { data, error } = useAsyncData(load);
  const [order, validDiscounts] = data ?? [];
  const [selectedId, setSelectedId] = useState(null);
  const [method, setMethod] = useState('CASH');
  const discounts = discountOptions(validDiscounts, order?.discount);
  const discountId = selectedId ?? String(order?.discount?.discountId ?? '');
  const percent = discounts.find((d) => String(d.discountId) === discountId)?.discountPercent ?? 0;

  if (!order) {
    return (
      <Modal onClose={onClose}>
        <div className="modal-body">{error ? <LoadError error={error} /> : <Loading />}</div>
      </Modal>
    );
  }
  return (
    <FormModal
      title={`Thanh toán HĐ #${orderId}`}
      submitText="Hoàn tất thanh toán"
      onClose={onClose}
      onSubmit={async () => {
        await orderApi.pay({ orderId, discountId, method });
        onDone();
      }}
    >
      <h3 className="text-center mb-4">{formatMoney(order.totalAmount)}</h3>
      <Field label="Mã giảm giá (Nếu có)" name="discountId" as="select" value={discountId} onChange={(event) => setSelectedId(event.target.value)}>
        <option value="">-- Không giảm giá --</option>
        {discounts.map((d) => <option key={d.discountId} value={d.discountId}>{d.name} (-{d.discountPercent}%)</option>)}
      </Field>
      <Field label="Phương thức thanh toán" name="method" as="select" value={method} onChange={(event) => setMethod(event.target.value)}>
        {Object.entries(PAYMENT_METHODS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
      </Field>
      <div className="d-flex justify-content-between h5 fw-bold border-top pt-3 text-danger">
        <span>Cần thanh toán:</span>
        <span>{formatMoney(order.totalAmount * (1 - percent / 100))}</span>
      </div>
    </FormModal>
  );
}

function OrderDetails({ order, onChanged, onClose, notify }) {
  const load = useCallback(() => orderApi.details(order.orderId), [order.orderId]);
  const { data: details, error, reload } = useAsyncData(load);
  const [adding, setAdding] = useState(false);
  const [removing, setRemoving] = useState(null);
  const editable = isOpen(order);

  const refresh = () => {
    reload();
    onChanged();
  };

  return (
    <Modal dialogClassName="modal-lg modal-dialog-scrollable" onClose={onClose}>
      <div className="modal-header bg-dark text-white">
        <h5 className="modal-title"><i className="fas fa-file-invoice me-2" />Chi tiết HĐ <span className="text-warning">#{order.orderId}</span></h5>
        <button type="button" className="btn-close btn-close-white" aria-label="Đóng" onClick={onClose} />
      </div>
      <div className="modal-body p-4">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h6 className="fw-bold mb-0 text-primary">Danh sách món</h6>
          {editable && <button type="button" className="btn btn-sm btn-outline-primary" onClick={() => setAdding(!adding)}><i className="fas fa-plus" /> Thêm món</button>}
        </div>

        {adding && <AddItemForm orderId={order.orderId} onAdded={refresh} notify={notify} />}

        {error && <LoadError error={error} onRetry={reload} />}
        {!details && !error && <Loading />}
        {details && (
          <div className="table-responsive">
            <table className="table table-bordered text-center align-middle">
              <thead className="bg-light"><tr><th>Món ăn</th><th>Đơn giá</th><th>SL</th><th>Tổng</th><th>Thao tác</th></tr></thead>
              <tbody>
                {details.map((detail) => (
                  <tr key={detail.detailId}>
                    <td className="text-start">
                      {detail.menuItem.name}<br />
                      <small className="text-muted">({detail.servedStatus === 'SERVED' ? 'Đã lên món' : 'Đang chờ'})</small>
                    </td>
                    <td>{formatMoney(detail.unitPrice)}</td>
                    <td>{detail.quantity}</td>
                    <td className="fw-bold">{formatMoney(detail.unitPrice * detail.quantity)}</td>
                    <td>
                      {editable && detail.servedStatus !== 'SERVED' ? (
                        <button type="button" className="btn btn-sm btn-outline-danger" title="Hủy món" aria-label={`Hủy ${detail.menuItem.name}`} onClick={() => setRemoving(detail)}><i className="fas fa-trash" /></button>
                      ) : (
                        <span className="badge bg-secondary">Cố định</span>
                      )}
                    </td>
                  </tr>
                ))}
                {details.length === 0 && <tr><td colSpan="5" className="text-muted">Chưa có món nào</td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {removing && (
        <FormModal
          title={`Hủy món ${removing.menuItem.name}`}
          submitText="Hủy Món"
          onClose={() => setRemoving(null)}
          onSubmit={async ({ quantity }) => {
            await orderApi.removeItem({ detailId: removing.detailId, quantity });
            setRemoving(null);
            refresh();
          }}
        >
          <Field label={`Nhập số lượng muốn hủy (tối đa ${removing.quantity})`} name="quantity" type="number" defaultValue="1" min="1" max={removing.quantity} required />
        </FormModal>
      )}
    </Modal>
  );
}

function AddItemForm({ orderId, onAdded, notify }) {
  const { data: items } = useAsyncData(orderApi.menuItems);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const form = Object.fromEntries(new FormData(event.currentTarget));
    setSaving(true);
    try {
      await orderApi.addItem({ orderId, ...form });
      onAdded();
    } catch (error) {
      notify('warning', 'Không thể thêm món', error.message);
    }
    setSaving(false);
  };

  return (
    <form className="bg-light p-3 rounded border mb-3 row g-2 mx-0" onSubmit={handleSubmit}>
      <div className="col-12 col-sm-7">
        <select name="itemId" className="form-select form-select-sm" aria-label="Chọn món" required>
          {items?.map((item) => <option key={item.itemId} value={item.itemId}>{item.name} - {formatMoney(item.price)}</option>)}
        </select>
      </div>
      <div className="col-6 col-sm-2"><input type="number" name="quantity" className="form-control form-control-sm" defaultValue="1" min="1" max={MAX_QUANTITY} aria-label="Số lượng" required /></div>
      <div className="col-6 col-sm-3"><button type="submit" className="btn btn-sm btn-primary w-100" disabled={saving || !items}>Thêm</button></div>
    </form>
  );
}
