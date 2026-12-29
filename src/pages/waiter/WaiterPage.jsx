import { useState } from 'react';
import LogoutDialog from '../../components/common/LogoutDialog.jsx';
import OrderInterface from '../../components/waiter/OrderInterface.jsx';
import { EmptyTableModal, ReservedTableModal, ReserveFormModal } from '../../components/waiter/TableModals.jsx';
import TableMap from '../../components/waiter/TableMap.jsx';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { useTopic } from '../../contexts/StompContext.jsx';
import { useDialogs } from '../../hooks/useDialogs.jsx';
import { useKeepAlive } from '../../hooks/useKeepAlive.js';
import { useTables } from '../../hooks/useTables.js';
import { usePageTitle } from '../../hooks/usePageTitle.js';
import * as waiterService from '../../services/waiterService.js';
import '../../styles/waiter.css';

export default function WaiterPage() {
  usePageTitle('Waiter Dashboard - Foodie');
  useKeepAlive();
  const { user } = useAuth();
  const tables = useTables();
  const { dialogs, notify, confirm } = useDialogs();
  // { type: 'empty' | 'reserve' | 'reserved' | 'order', table, reservation?, orderId? }
  const [view, setView] = useState(null);
  const [loggingOut, setLoggingOut] = useState(false);

  useTopic('/topic/tables', (message) => {
    const [event, tableName] = message.split('|');
    if (event === 'CHECKOUT_REQUEST') notify('warning', '🛎️ KHÁCH GỌI THANH TOÁN', `${tableName} vừa yêu cầu tính tiền!`);
    if (event === 'RESERVATION_CONFIRMED') notify('success', '📋 BÀN ĐÃ ĐẶT TRƯỚC', `Admin vừa xác nhận đặt chỗ cho ${tableName}!`);
    tables.reload();
  });

  const closeAndReload = () => {
    setView(null);
    tables.reload();
  };

  /** Chạy một thao tác, lỗi thì hiện thông báo của server. Trả về true nếu thành công. */
  const run = async (errorTitle, action) => {
    try {
      await action();
      return true;
    } catch (error) {
      notify('warning', errorTitle, error.message);
      return false;
    }
  };

  const openTable = (table) =>
    run('Không mở được bàn', async () => {
      if (table.status === 'EMPTY') {
        setView({ type: 'empty', table });
      } else if (table.status === 'RESERVED') {
        const reservation = await waiterService.getReservation(table.tableId);
        setView({ type: 'reserved', table, reservation });
      } else {
        const order = await waiterService.getActiveOrder(table.tableId);
        if (!order) throw new Error(`Không tìm thấy hóa đơn đang mở của ${table.tableName}.`);
        if (!order.customerName?.trim()) {
          notify('warning', 'BÀN CHƯA CÓ KHÁCH!', 'Bàn này đang mở nhưng khách chưa nhập tên. Bạn có thể xem mã hóa đơn, nhưng chưa thể thêm món cho đến khi khách đăng nhập.');
        }
        setView({ type: 'order', table, orderId: order.orderId });
      }
    });

  const createOrder = () =>
    run('Không thể mở bàn', async () => {
      await waiterService.createOrder(view.table.tableId);
      closeAndReload();
    });

  const reserve = async (form) => {
    await waiterService.quickReserve({ ...form, tableId: view.table.tableId });
    closeAndReload();
    notify('success', 'Đặt bàn', 'Đã ghi nhận lịch hẹn của khách.');
  };

  const askCancelReservation = () =>
    confirm({
      title: 'Hủy đặt bàn',
      message: view.reservation?.email
        ? `Hủy lượt đặt bàn này? Khách sẽ nhận email thông báo tại ${view.reservation.email}.`
        : 'Hủy lượt đặt bàn này? Khách không để lại email nên bạn cần tự báo cho khách.',
      confirmText: 'Có',
      onConfirm: () =>
        run('Không thể hủy đặt bàn', async () => {
          await waiterService.cancelReservation(view.table.tableId);
          closeAndReload();
          notify('success', 'Đã hủy', 'Lượt đặt bàn đã được hủy.');
        }),
    });

  const askCancelOrder = () =>
    confirm({
      title: 'Hủy hóa đơn',
      message: 'Hủy hóa đơn này? Lệnh này sẽ xóa toàn bộ dữ liệu bàn!',
      confirmText: 'Có',
      onConfirm: () =>
        run('Cảnh báo', async () => {
          await waiterService.cancelOrder(view.table.tableId);
          closeAndReload();
        }),
    });

  const close = () => setView(null);
  return (
    <div className="page-waiter">
      <div className="sidebar">
        <div className="user-profile d-flex align-items-center gap-3">
          <div className="rounded-circle d-flex align-items-center justify-content-center shadow-sm text-white" style={{ minWidth: 48, height: 48, background: 'rgba(255,255,255,0.2)', fontSize: '1.2rem', border: '2px solid rgba(255,255,255,0.5)' }}>
            <i className="fas fa-user-tie" />
          </div>
          <div style={{ overflow: 'hidden' }}>
            <div className="fw-bold text-white text-truncate" style={{ fontSize: '1.15rem', fontFamily: "'Lora', serif" }}>{user.fullName}</div>
            <div className="fw-bold mt-1 text-uppercase" style={{ color: '#fff8f1', fontSize: '0.75rem', letterSpacing: 1 }}>Phục vụ bàn</div>
          </div>
        </div>
        <button type="button" className="nav-item active py-3 mt-1 w-100 border-top-0 border-end-0 border-bottom-0 d-none d-lg-flex" onClick={tables.reload}>
          <i className="fas fa-th-large me-2 text-center" style={{ width: 25 }} /> Danh mục bàn
        </button>
        <button type="button" className="nav-item logout-btn bg-transparent border-start-0 border-end-0 border-bottom-0" onClick={() => setLoggingOut(true)}>
          <i className="fas fa-sign-out-alt me-2" /> Đăng xuất
        </button>
      </div>

      <main className="main-content">
        <TableMap tables={tables} onSelect={openTable} />
      </main>

      {view?.type === 'empty' && <EmptyTableModal table={view.table} onOpen={createOrder} onReserve={() => setView({ ...view, type: 'reserve' })} onClose={close} />}
      {view?.type === 'reserve' && <ReserveFormModal onSubmit={reserve} onClose={close} />}
      {view?.type === 'reserved' && <ReservedTableModal reservation={view.reservation} onOpen={createOrder} onCancel={askCancelReservation} onClose={close} />}
      {view?.type === 'order' && (
        <OrderInterface
          key={view.orderId}
          table={view.table}
          orderId={view.orderId}
          notify={notify}
          confirm={confirm}
          onCancelOrder={askCancelOrder}
          onPaid={() => {
            closeAndReload();
            notify('success', 'Thanh toán thành công', 'Hóa đơn đã được lưu vào lịch sử thanh toán.');
          }}
          onClose={closeAndReload}
        />
      )}
      {loggingOut && <LogoutDialog onClose={() => setLoggingOut(false)} onError={(error) => notify('warning', 'Không thể đăng xuất', error.message)} />}
      {dialogs}
    </div>
  );
}
