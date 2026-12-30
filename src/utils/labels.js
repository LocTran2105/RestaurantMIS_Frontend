export const ROLE_LABELS = { ADMIN: 'Quản lý', WAITER: 'Phục vụ', CHEF: 'Đầu bếp' };
export const ROLE_HOME = { ADMIN: '/admin/dashboard', WAITER: '/waiter', CHEF: '/chef' };

/** status -> [nhãn, màu Bootstrap] */
export const ORDER_STATUS = {
  OPEN: ['Đang phục vụ', 'secondary'],
  PENDING_PAYMENT: ['Chờ thanh toán', 'warning'],
  PAID: ['Đã thanh toán', 'success'],
  CANCELLED: ['Đã hủy', 'danger'],
};
export const PAYMENT_METHODS = { CASH: 'Tiền mặt', TRANSFER: 'Chuyển khoản / QR' };
export const RESERVATION_STATUS = {
  PENDING: ['Chờ duyệt', 'warning'],
  CONFIRMED: ['Đã xác nhận', 'success'],
  CANCELLED: ['Đã từ chối', 'danger'],
  DONE: ['Hoàn tất', 'info'],
};
export const TABLE_STATUS = {
  EMPTY: ['Trống', 'success'],
  OCCUPIED: ['Có khách', 'danger'],
  RESERVED: ['Đặt trước', 'warning'],
};
