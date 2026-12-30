import { useCallback, useState } from 'react';
import { useTopic } from '../../contexts/StompContext.jsx';
import { useAsyncData } from '../../hooks/useAsyncData.js';
import * as waiterService from '../../services/waiterService.js';
import { discountOptions } from '../../utils/discount.js';
import { formatMoney } from '../../utils/format.js';
import { PAYMENT_METHODS } from '../../utils/labels.js';
import Modal from '../common/Modal.jsx';
import { LoadError, Loading } from '../common/Status.jsx';

export default function OrderInterface({ table, orderId, notify, confirm, onCancelOrder, onPaid, onClose }) {
  const loadOrder = useCallback(
    () => Promise.all([waiterService.getOrderDetails(orderId), waiterService.getOrder(orderId)]).then(([details, order]) => ({ details, order })),
    [orderId],
  );
  const { data, error, reload } = useAsyncData(loadOrder);

  useTopic(`/topic/order/${orderId}`, (message) => {
    if (message === 'ITEM_STATUS_UPDATED' || message === 'CUSTOMER_UPDATE') reload();
  });

  const run = async (errorTitle, action) => {
    try {
      await action();
      reload();
    } catch (e) {
      notify('warning', errorTitle, e.message);
    }
  };

  const addItem = (item) => {
    if (!item.isAvailable) {
      notify('warning', 'Đã hết hàng', `Món ${item.name} hiện đang tạm hết, không thể gọi!`);
      return;
    }
    run('Không thể thêm món', () => waiterService.addItem(orderId, item.itemId));
  };

  const askRemoveItem = (detail) =>
    confirm({
      title: 'Hủy món',
      message: `Bạn muốn bỏ món ${detail.menuItem.name} khỏi hóa đơn?`,
      confirmText: 'Có',
      onConfirm: () => run('Không thể xóa món', () => waiterService.removeItem(detail.orderDetailId)),
    });

  const askPay = (method, total) => {
    if (total <= 0) {
      notify('warning', 'Không thể thanh toán', 'Không có khoản tiền cần thanh toán! Nếu bàn trống, vui lòng chọn HỦY HÓA ĐƠN.');
      return;
    }
    confirm({
      title: 'Xác nhận thanh toán',
      message: `Hoàn tất hóa đơn ${formatMoney(total)} cho ${table.tableName} bằng ${PAYMENT_METHODS[method].toLowerCase()}?`,
      confirmText: 'Thanh toán',
      confirmClass: 'btn-success',
      onConfirm: async () => {
        try {
          await waiterService.payOrder(orderId, method);
          onPaid();
        } catch (e) {
          notify('warning', 'Cảnh báo Thanh toán', e.message);
        }
      },
    });
  };

  return (
    <Modal dialogClassName="modal-fullscreen" onClose={onClose}>
      <div className="modal-header text-white border-0 py-3 shadow-sm" style={{ backgroundColor: 'var(--header-brown)' }}>
        <h5 className="fw-800 mb-0 text-white">
          <i className="fas fa-utensils me-3" />PHỤC VỤ {table.tableName.toUpperCase()}
          <span className="badge bg-white text-dark ms-2" style={{ fontFamily: "'Inter', sans-serif" }}>#{orderId}</span>
        </h5>
        <div className="d-flex gap-2 align-items-center ms-auto">
          <button type="button" className="btn btn-outline-light btn-sm fw-bold border-0" onClick={onCancelOrder}><i className="fas fa-trash-alt me-1" /> HỦY HÓA ĐƠN</button>
          <button type="button" className="btn-close btn-close-white m-0" aria-label="Đóng" onClick={onClose} />
        </div>
      </div>
      <div className="modal-body p-0 d-flex flex-column flex-lg-row bg-light">
        <MenuPicker onPick={addItem} />
        <div className="order-panel bg-white shadow-lg d-flex flex-column border-start flex-shrink-0">
          {error && <LoadError error={error} onRetry={reload} />}
          {!data && !error && <Loading />}
          {data && (
            <OrderSummary
              // Đổi mã giảm giá trên server thì ô chọn khởi tạo lại theo giá trị mới
              key={data.order.discount?.discountId ?? 'none'}
              {...data}
              onRemove={askRemoveItem}
              onApplyDiscount={(discountId) =>
                run('Không thể áp dụng mã', async () => {
                  await waiterService.applyDiscount(orderId, discountId);
                  notify('success', 'Cập nhật mã', 'Hóa đơn đã áp dụng mức giảm mới.');
                })
              }
              onPay={askPay}
              onPrint={() => window.open(`/waiter/print-invoice/${orderId}`, '_blank', 'width=400,height=600')}
            />
          )}
        </div>
      </div>
    </Modal>
  );
}

function MenuPicker({ onPick }) {
  const { data: categories } = useAsyncData(waiterService.getCategories);
  const { data: items, error, reload } = useAsyncData(waiterService.getMenuItems);
  const [categoryId, setCategoryId] = useState(null);
  const [keyword, setKeyword] = useState('');
  useTopic('/topic/menu', reload);

  const text = keyword.trim().toLowerCase();
  const visible = items?.filter(
    (item) => (categoryId === null || item.category.categoryId === categoryId) && item.name.toLowerCase().includes(text),
  );

  return (
    <div className="flex-grow-1 p-4 overflow-auto" style={{ minWidth: 0 }}>
      <div className="search-box">
        <i className="fas fa-search" />
        <input type="text" className="form-control search-input shadow-sm" placeholder="Tìm món ăn..." aria-label="Tìm món ăn" value={keyword} onChange={(event) => setKeyword(event.target.value)} />
      </div>
      <div className="d-flex gap-2 mb-4 overflow-auto pb-2">
        {[{ categoryId: null, name: 'Tất cả' }, ...(categories ?? [])].map((category) => (
          <button type="button" key={category.categoryId ?? 'all'} className={`category-pill ${category.categoryId === categoryId ? 'active' : ''}`} onClick={() => setCategoryId(category.categoryId)}>
            {category.name}
          </button>
        ))}
      </div>
      {error && <LoadError error={error} onRetry={reload} />}
      {!items && !error && <Loading />}
      <div className="row row-cols-2 row-cols-md-3 row-cols-xl-5 g-3">
        {visible?.map((item) => (
          <div className="col" key={item.itemId}>
            <button type="button" className={`card h-100 w-100 align-items-center menu-item-card p-3 text-center border-0 shadow-sm ${item.isAvailable ? '' : 'opacity-50 bg-light'}`} onClick={() => onPick(item)}>
              <span className="fw-bold text-dark mb-1 small" style={{ minHeight: 40 }}>{item.name}</span>
              <span className={`fw-800 ${item.isAvailable ? 'text-danger' : 'text-secondary'}`}>{formatMoney(item.price)}</span>
              {!item.isAvailable && <span className="badge bg-secondary mt-2">Tạm hết</span>}
            </button>
          </div>
        ))}
        {visible?.length === 0 && <div className="col-12 w-100 text-center py-5 text-muted">Không tìm thấy món</div>}
      </div>
    </div>
  );
}

function OrderSummary({ details, order, onRemove, onApplyDiscount, onPay, onPrint }) {
  const { data: discounts } = useAsyncData(waiterService.getActiveDiscounts);
  const [discountId, setDiscountId] = useState(String(order.discount?.discountId ?? ''));
  const [method, setMethod] = useState('CASH');

  const subTotal = details.reduce((sum, d) => sum + d.unitPrice * d.quantity, 0);
  const discountAmount = (subTotal * (order.discount?.discountPercent ?? 0)) / 100;
  const total = subTotal - discountAmount;

  return (
    <>
      <div className="p-4 flex-grow-1 overflow-auto">
        {/* Khách phải nhập đúng tên này mới vào được bàn, nên phục vụ cần thấy để hỗ trợ khi khách quên */}
        <div className="mb-3"><i className="fas fa-user me-2 text-secondary" />Khách: <strong>{order.customerName?.trim() || 'Chưa nhập tên'}</strong></div>
        <h6 className="fw-bold text-uppercase text-secondary small mb-4">Món đã chọn</h6>
        {details.map((detail) => (
          <div className="d-flex justify-content-between align-items-center mb-3 p-3 order-item-row" key={detail.orderDetailId}>
            <div className="pe-2">
              <div className="fw-bold text-dark small">{detail.menuItem.name}</div>
              <div className="text-muted small">{formatMoney(detail.unitPrice)} x {detail.quantity}</div>
              {detail.note && <div className="small text-warning-emphasis"><i className="fas fa-sticky-note me-1" />{detail.note}</div>}
            </div>
            <button type="button" className="btn btn-sm text-danger border-0" aria-label={`Hủy ${detail.menuItem.name}`} onClick={() => onRemove(detail)}><i className="fas fa-minus-circle fa-lg" /></button>
          </div>
        ))}
        {details.length === 0 && <div className="text-center py-5 text-muted small">Bàn trống</div>}
      </div>
      <div className="p-4 bg-light border-top">
        <div className="mb-3">
          <label className="small fw-bold text-muted text-uppercase mb-1 d-block" htmlFor="order-discount">Giảm giá</label>
          <div className="input-group input-group-sm">
            <select id="order-discount" className="form-select rounded-start-3" value={discountId} onChange={(event) => setDiscountId(event.target.value)}>
              <option value="">--- Không áp dụng ---</option>
              {discountOptions(discounts, order.discount).map((d) => <option key={d.discountId} value={d.discountId}>{d.name} (-{d.discountPercent}%)</option>)}
            </select>
            <button type="button" className="btn btn-primary fw-bold px-3 rounded-end-3" onClick={() => onApplyDiscount(discountId)}>ÁP DỤNG</button>
          </div>
        </div>
        <div className="mb-3">
          <label className="small fw-bold text-muted text-uppercase mb-1 d-block" htmlFor="order-method">Phương thức thanh toán</label>
          <select id="order-method" className="form-select form-select-sm rounded-3" value={method} onChange={(event) => setMethod(event.target.value)}>
            {Object.entries(PAYMENT_METHODS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </div>
        <div className="d-flex justify-content-between small text-muted mb-1"><span>Tạm tính:</span><span>{formatMoney(subTotal)}</span></div>
        <div className="d-flex justify-content-between small text-success mb-2"><span>Giảm giá:</span><span>-{formatMoney(discountAmount)}</span></div>
        <div className="d-flex justify-content-between h4 fw-800 mb-3 text-dark"><span>TỔNG CỘNG</span><span className="text-danger">{formatMoney(total)}</span></div>
        <div className="d-grid gap-2">
          <button type="button" className="btn btn-success btn-lg py-3 fw-800 rounded-4 shadow" onClick={() => onPay(method, total)}>THANH TOÁN</button>
          <button type="button" className="btn btn-outline-dark py-2 fw-bold rounded-4" onClick={onPrint}>IN TẠM TÍNH</button>
        </div>
      </div>
    </>
  );
}
