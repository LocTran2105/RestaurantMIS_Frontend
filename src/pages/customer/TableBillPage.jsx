import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import ChatWidget from '../../components/ai/ChatWidget.jsx';
import Modal from '../../components/common/Modal.jsx';
import { LoadError, Loading } from '../../components/common/Status.jsx';
import { useTopic } from '../../contexts/StompContext.jsx';
import { useDialogs } from '../../hooks/useDialogs.jsx';
import { usePageTitle } from '../../hooks/usePageTitle.js';
import { useTableData } from '../../hooks/useTableData.js';
import { getBill, requestCheckout } from '../../services/customerService.js';
import { formatMoney } from '../../utils/format.js';
import '../../styles/table-bill.css';

const SERVED_STATUS = {
  PENDING: ['Chờ xác nhận', 'status-pending'],
  COOKING: ['Đang nấu', 'status-cooking'],
  SERVED: ['Hoàn tất', 'status-served'],
};

export default function TableBillPage() {
  usePageTitle('Hóa Đơn Của Bạn - Foodie');
  const navigate = useNavigate();
  const [paid, setPaid] = useState(false);
  // Thanh toán xong phiên bàn hết hiệu lực; để khách kịp đọc thông báo rồi mới chuyển trang
  const { data: bill, error, reload } = useTableData(getBill, { redirect: !paid });
  const { dialogs, notify, confirm } = useDialogs();
  const [waiterChanges, setWaiterChanges] = useState([]);

  useTopic(bill && `/topic/order/${bill.orderId}`, (message) => {
    const [event, action, itemName] = message.split('|');
    if (event === 'PAID_SUCCESS') {
      setPaid(true);
      setWaiterChanges([]);
      return;
    }
    if (event === 'WAITER_UPDATE') setWaiterChanges((current) => [...current, { added: action === 'ADD', itemName }]);
    reload();
  });

  useEffect(() => {
    if (!paid) return undefined;
    const timer = setTimeout(() => navigate('/table/login', { replace: true }), 3000);
    return () => clearTimeout(timer);
  }, [paid, navigate]);

  const askCheckout = () => {
    if (!bill.allServed) {
      notify('danger', 'Chưa thể thanh toán', 'Vui lòng đợi tất cả các món được phục vụ (Hoàn tất) trước khi tính tiền.');
      return;
    }
    confirm({
      title: 'Xác nhận',
      message: 'Gọi nhân viên ra tính tiền cho bàn của bạn?',
      icon: 'fa-bell text-warning',
      confirmText: 'Gọi',
      confirmClass: 'btn-warning text-dark',
      onConfirm: async () => {
        try {
          await requestCheckout();
          notify('success', 'Thành công', 'Đã gửi yêu cầu thanh toán!');
        } catch (e) {
          // Hóa đơn vừa được đóng: reload bên dưới sẽ đưa khách về trang đăng nhập bàn
          if (e.message !== 'error_session') notify('danger', 'Không thể thanh toán', e.message);
        }
        reload();
      },
    });
  };

  if (error && !bill) return <LoadError error={error} onRetry={reload} />;
  if (!bill) return <Loading />;

  const requested = bill.status !== 'OPEN';
  const closeChanges = () => setWaiterChanges([]);
  return (
    <div className="page-table-bill">
      <header className="top-header">
        <Link to="/table/menu" className="back-btn" aria-label="Quay lại menu"><i className="fas fa-arrow-left" /></Link>
        <h1 className="page-title">Chi tiết hóa đơn #{bill.orderId}</h1>
      </header>

      <div className="container-fluid px-3 pt-4 pb-5">
        <div className="bill-card mb-5">
          <h5 className="fw-bold mb-3"><i className="fas fa-receipt me-2 text-muted" />Danh sách đã gọi</h5>
          {bill.items.length === 0 && (
            <div className="text-center text-muted py-4"><i className="fas fa-folder-open fa-3x mb-3 opacity-25" /><p>Bạn chưa gọi món nào.</p></div>
          )}
          {bill.items.map((item) => {
            const [label, className] = SERVED_STATUS[item.servedStatus];
            return (
              <div className="item-row d-flex justify-content-between align-items-center" key={item.orderDetailId}>
                <div className="flex-fill pe-3">
                  <div className="fw-bold text-dark fs-6">{item.name}</div>
                  <div className="small text-muted mt-1">{formatMoney(item.unitPrice)} x {item.quantity}</div>
                  {item.note && <div className="small text-warning-emphasis mt-1">📝: {item.note}</div>}
                </div>
                <div className="text-end">
                  <div className="fw-bold text-dark mb-2">{formatMoney(item.unitPrice * item.quantity)}</div>
                  <span className={`badge rounded-pill px-3 py-2 ${className}`}>{label}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="bottom-checkout">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <span className="text-muted fw-bold">Tổng thanh toán:</span>
          <span className="fs-4 text-dark fw-bold">{formatMoney(bill.totalAmount)}</span>
        </div>
        {requested ? (
          <button type="button" className="btn-checkout bg-secondary shadow-none" disabled><i className="fas fa-check-circle me-2" /> ĐÃ YÊU CẦU THANH TOÁN</button>
        ) : (
          <button type="button" className={`btn-checkout ${bill.allServed ? '' : 'bg-secondary shadow-none'}`} style={bill.allServed ? undefined : { backgroundImage: 'none' }} onClick={askCheckout}><i className="fas fa-bell me-2" /> YÊU CẦU THANH TOÁN</button>
        )}
      </div>

      {!paid && <ChatWidget context="TABLE" chatKey={`order-${bill.orderId}`} bottom={165} />}

      {waiterChanges.length > 0 && (
        <Modal dialogClassName="modal-dialog-centered modal-sm" contentClassName="p-4 text-center" contentStyle={{ borderRadius: 25 }} zIndex={1060} onClose={closeChanges}>
          <div className="mb-3"><i className="fas fa-info-circle text-primary" style={{ fontSize: '3.5rem' }} /></div>
          <h5 className="fw-bold">Cập nhật hóa đơn</h5>
          <div className="text-muted small">Nhân viên vừa thay đổi thực đơn của bạn:</div>
          <div className="text-start mt-3 p-3 bg-light rounded-3 border" style={{ maxHeight: 250, overflowY: 'auto' }}>
            {waiterChanges.map(({ added, itemName }, index) => (
              <div className="d-flex align-items-center mb-2 text-dark" key={index}>
                <i className={`fas me-2 fs-5 ${added ? 'fa-plus-circle text-success' : 'fa-minus-circle text-danger'}`} />
                <span>{added ? 'Thêm' : 'Hủy'}: <strong>{itemName}</strong></span>
              </div>
            ))}
          </div>
          <button type="button" className="btn btn-primary w-100 rounded-pill fw-bold mt-3" onClick={closeChanges}><i className="fas fa-check me-2" /> ĐÃ HIỂU</button>
        </Modal>
      )}
      {paid && (
        <Modal dialogClassName="modal-dialog-centered modal-sm" contentClassName="p-4 text-center" contentStyle={{ borderRadius: 25 }} zIndex={1090} onClose={() => navigate('/table/login', { replace: true })}>
          <div className="mb-3"><i className="fas fa-check-circle text-success" style={{ fontSize: '3.5rem' }} /></div>
          <h5 className="fw-bold">Thanh toán thành công</h5>
          <p className="text-muted small mb-0">Cảm ơn quý khách! Hóa đơn đã được thanh toán.</p>
        </Modal>
      )}
      {dialogs}
    </div>
  );
}
