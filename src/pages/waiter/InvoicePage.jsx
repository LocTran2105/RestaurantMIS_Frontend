import { useCallback, useState } from 'react';
import { useParams } from 'react-router-dom';
import { LoadError, Loading } from '../../components/common/Status.jsx';
import { useAsyncData } from '../../hooks/useAsyncData.js';
import { usePageTitle } from '../../hooks/usePageTitle.js';
import { getOrder, getOrderDetails } from '../../services/waiterService.js';
import { formatMoney, formatDateTime, toDateTimeInput } from '../../utils/format.js';
import '../../styles/invoice.css';

// Tài khoản nhận tiền, giữ nguyên theo mẫu hóa đơn cũ (invoice_print.html)
const VIETQR_ACCOUNT = 'MB-0379453195';

export default function InvoicePage() {
  const { orderId } = useParams();
  usePageTitle(`Hóa đơn #${orderId}`);
  const [printedAt] = useState(() => formatDateTime(toDateTimeInput(new Date())));
  const load = useCallback(
    () => Promise.all([getOrder(orderId), getOrderDetails(orderId)]).then(([order, details]) => {
      if (!order) throw new Error('Không tìm thấy hóa đơn!');
      return { order, details };
    }),
    [orderId],
  );
  const { data, error, reload } = useAsyncData(load);

  if (error) return <LoadError error={error} onRetry={reload} />;
  if (!data) return <Loading />;

  const { order, details } = data;
  const qrQuery = new URLSearchParams({ amount: Math.round(order.finalAmount), addInfo: `Thanh toan don hang ${order.orderId}` });
  return (
    <div className="page-invoice">
      <div className="text-center header">
        <h2>Foodie restaurant</h2>
        <p style={{ fontSize: 11 }}>Số 1 Võ Văn Ngân, Thủ Đức, TP.HCM</p>
        <p style={{ fontSize: 14, fontWeight: 'bold' }}>HÓA ĐƠN THANH TOÁN</p>
        <p>#{order.orderId} - {order.table.tableName}</p>
      </div>
      <div className="line" />
      <table>
        <tbody>
          {details.map((detail) => (
            <tr key={detail.orderDetailId}>
              <td>{detail.menuItem.name}</td>
              <td className="text-center">{detail.quantity}</td>
              <td className="text-end">{formatMoney(detail.unitPrice * detail.quantity)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="line" />
      <table className="total-section">
        <tbody>
          <tr><td>Tạm tính:</td><td className="text-end">{formatMoney(order.totalAmount)}</td></tr>
          {order.discount && (
            <tr><td>Giảm giá ({order.discount.name}):</td><td className="text-end">-{formatMoney(order.totalAmount - order.finalAmount)}</td></tr>
          )}
          <tr style={{ fontWeight: 800, fontSize: 16 }}><td>TỔNG CỘNG:</td><td className="text-end">{formatMoney(order.finalAmount)}</td></tr>
        </tbody>
      </table>
      <div className="text-center qr-code">
        <p style={{ fontSize: 10, marginBottom: 5 }}>Quét mã để thanh toán Chuyển khoản</p>
        <img src={`https://img.vietqr.io/image/${VIETQR_ACCOUNT}-compact.png?${qrQuery}`} alt="Mã QR thanh toán" />
      </div>
      <div className="text-center" style={{ marginTop: 15, fontSize: 11 }}>
        <p>Cảm ơn quý khách!</p>
        <p>{printedAt}</p>
      </div>
      <button type="button" className="btn btn-dark btn-sm w-100 no-print" onClick={() => window.print()}><i className="fas fa-print me-2" />In hóa đơn</button>
    </div>
  );
}
