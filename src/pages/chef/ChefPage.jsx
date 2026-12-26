import { useState } from 'react';
import LogoutDialog from '../../components/common/LogoutDialog.jsx';
import Modal from '../../components/common/Modal.jsx';
import { LoadError, Loading } from '../../components/common/Status.jsx';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { useStompConnected, useTopic } from '../../contexts/StompContext.jsx';
import { useAsyncData } from '../../hooks/useAsyncData.js';
import { useDialogs } from '../../hooks/useDialogs.jsx';
import { useKeepAlive } from '../../hooks/useKeepAlive.js';
import { usePageTitle } from '../../hooks/usePageTitle.js';
import { getKitchenOrders, updateItemStatus } from '../../services/chefService.js';
import '../../styles/chef.css';

export default function ChefPage() {
  usePageTitle('Kitchen Dashboard - RESTO MIS');
  useKeepAlive();
  const { user } = useAuth();
  const connected = useStompConnected();
  const { data: orders, error, reload } = useAsyncData(getKitchenOrders);
  const { dialogs, notify } = useDialogs();
  const [cancelledItems, setCancelledItems] = useState({}); // orderId -> tên các món vừa bị hủy
  const [viewingOrderId, setViewingOrderId] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);
  const [loggingOut, setLoggingOut] = useState(false);

  useTopic('/topic/kitchen', (message) => {
    const [event, orderId, itemName] = message.split('|');
    if (event === 'ITEM_REMOVED') {
      setCancelledItems((current) => ({ ...current, [orderId]: [...(current[orderId] ?? []), itemName] }));
    }
    reload();
  });

  const advance = async (item) => {
    setUpdatingId(item.orderDetailId);
    try {
      await updateItemStatus(item.orderDetailId, item.status === 'PENDING' ? 'COOKING' : 'SERVED');
    } catch (e) {
      notify('warning', 'Không cập nhật được món', e.message === 'error' ? 'Món này có thể vừa bị hủy. Danh sách đã được tải lại.' : e.message);
    }
    setUpdatingId(null);
    reload();
  };

  const acknowledgeCancelled = () => {
    setCancelledItems((current) => {
      const rest = { ...current };
      delete rest[viewingOrderId];
      return rest;
    });
    setViewingOrderId(null);
  };

  // Hóa đơn chỉ còn món đã hủy thì không còn trong danh sách bếp, vẫn phải báo cho bếp biết
  const orderIds = new Set(orders?.map((order) => String(order.orderId)));
  const orphanCancelled = Object.keys(cancelledItems).filter((orderId) => !orderIds.has(orderId));

  return (
    <div className="page-chef">
      <div className="drawer">
        <div className="user-profile p-4 border-bottom border-secondary d-flex align-items-center gap-3">
          <div className="rounded-circle d-flex align-items-center justify-content-center shadow-sm text-white" style={{ minWidth: 55, height: 55, background: 'linear-gradient(135deg, #f97316, #ea580c)', fontSize: '1.5rem' }}>
            <i className="fas fa-kitchen-set" />
          </div>
          <div style={{ overflow: 'hidden' }}>
            <div className="fw-bold text-white text-truncate">{user.fullName}</div>
            <div className="text-warning small mt-1 fw-bold text-uppercase" style={{ letterSpacing: 1 }}><i className="fas fa-circle text-success me-1" style={{ fontSize: '0.6rem' }} /> Bếp Trưởng</div>
          </div>
        </div>
        <div className="mt-3"><span className="nav-link active"><i className="fas fa-fire me-3 text-danger" />Đang chế biến</span></div>
        <button type="button" className="logout-btn fw-bold text-center bg-transparent border-start-0 border-end-0 border-bottom-0" onClick={() => setLoggingOut(true)}>
          <i className="fas fa-sign-out-alt me-2" /> ĐĂNG XUẤT
        </button>
      </div>

      <main className="main-content">
        <div className="d-flex flex-wrap gap-3 justify-content-between align-items-center mb-5">
          <h2 className="mb-0 text-dark">
            Danh sách món đợi <span className="badge bg-danger rounded-pill shadow-sm fs-5 ms-2" style={{ fontFamily: "'Inter', sans-serif" }}>{orders?.length ?? 0}</span>
          </h2>
          <div className={`fw-bold px-3 py-2 rounded-pill shadow-sm border ${connected ? 'text-success bg-success-subtle border-success-subtle' : 'text-danger bg-danger-subtle border-danger-subtle'}`}>
            <i className="fas fa-wifi me-2" /> {connected ? 'Trực tuyến' : 'Đang kết nối...'}
          </div>
        </div>

        {orphanCancelled.map((orderId) => (
          <button type="button" key={orderId} className="alert alert-danger w-100 text-start fw-bold" onClick={() => setViewingOrderId(orderId)}>
            <i className="fas fa-exclamation-circle me-2" />HĐ #{orderId} có món vừa bị hủy. Bấm để xem.
          </button>
        ))}
        {error && <LoadError error={error} onRetry={reload} />}
        {!orders && !error && <Loading text="Đang tải danh sách món ăn..." />}
        {orders?.length === 0 && (
          <div className="text-center py-5 text-muted mt-5">
            <i className="fas fa-clipboard-check fa-4x mb-3" style={{ color: '#cbd5e1' }} />
            <h4 className="text-secondary">Bếp đang rảnh</h4>
            <p>Chưa có món ăn nào cần chế biến lúc này.</p>
          </div>
        )}
        {orders?.map((order) => (
          <div className="card mb-4 border-0 shadow-sm overflow-hidden" style={{ borderRadius: 20 }} key={order.orderId}>
            <div className="card-header bg-white card-header-kitchen py-3 d-flex justify-content-between align-items-center px-4">
              <span className="lora-font fs-5" style={{ color: '#570606' }}>
                <i className="fas fa-utensils text-danger me-2" />BÀN: {order.tableName}
                {cancelledItems[order.orderId] && (
                  <button type="button" className="cancel-dot border-0 p-0" title="Có món vừa bị hủy!" aria-label="Xem món vừa bị hủy" onClick={() => setViewingOrderId(order.orderId)} />
                )}
              </span>
              <span className="badge bg-dark text-white px-3 py-2 fs-6 rounded-pill">HĐ #{order.orderId}</span>
            </div>
            <div className="card-body p-0 table-responsive">
              <table className="table table-hover align-middle mb-0">
                <tbody>
                  {order.items.map((item) => {
                    const pending = item.status === 'PENDING';
                    return (
                      <tr key={item.orderDetailId}>
                        <td width="45%" className="ps-4 py-4">
                          <div className="fw-bold text-dark" style={{ fontSize: '1.15rem' }}>{item.menuItemName}</div>
                          {item.note && <div className="note-box"><i className="fas fa-sticky-note me-2" />{item.note}</div>}
                        </td>
                        <td className="text-center fw-bold fs-4 text-danger">x{item.quantity}</td>
                        <td className="text-center">
                          <span className={`badge px-3 py-2 rounded-pill fs-6 ${pending ? 'bg-light text-secondary border' : 'bg-warning text-dark shadow-sm'}`}>{pending ? 'CHỜ' : 'ĐANG NẤU'}</span>
                        </td>
                        <td className="text-end pe-4">
                          <button type="button" className={`btn fw-bold rounded-pill px-4 py-2 shadow-sm ${pending ? 'btn-outline-primary' : 'btn-success'}`} disabled={updatingId === item.orderDetailId} onClick={() => advance(item)}>
                            {pending ? 'NHẬN MÓN' : <>HOÀN THÀNH <i className="fas fa-check ms-1" /></>}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </main>

      {viewingOrderId !== null && (
        <Modal dialogClassName="modal-sm modal-dialog-centered" contentStyle={{ borderRadius: 20 }} onClose={() => setViewingOrderId(null)}>
          <div className="modal-header border-0 pb-0 mt-2 mx-2">
            <h5 className="text-danger mb-0"><i className="fas fa-exclamation-circle me-2" />Món vừa bị hủy</h5>
            <button type="button" className="btn-close shadow-none" aria-label="Đóng" onClick={() => setViewingOrderId(null)} />
          </div>
          <div className="modal-body px-4">
            {cancelledItems[viewingOrderId]?.map((name, index) => (
              <div key={index} className="mb-2 p-3 rounded bg-danger-subtle text-danger border-start border-danger border-4 fw-bold shadow-sm">{name}</div>
            ))}
          </div>
          <div className="modal-footer border-0 pt-0 justify-content-center pb-4">
            <button type="button" className="btn btn-light border fw-bold rounded-pill px-5 text-secondary" onClick={acknowledgeCancelled}>ĐÃ HIỂU</button>
          </div>
        </Modal>
      )}
      {loggingOut && <LogoutDialog onClose={() => setLoggingOut(false)} onError={(e) => notify('warning', 'Không thể đăng xuất', e.message)} />}
      {dialogs}
    </div>
  );
}
