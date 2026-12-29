import { formatDateTime, formatMoney } from './format.js';
import { ORDER_STATUS, RESERVATION_STATUS, ROLE_LABELS, TABLE_STATUS } from './labels.js';

/** action -> [nhãn, màu Bootstrap] */
const ACTIONS = {
  CREATE: ['Thêm mới', 'success'],
  UPDATE: ['Chỉnh sửa', 'primary'],
  DELETE: ['Xóa', 'danger'],
  CREATE_ORDER: ['Mở hóa đơn', 'success'],
  ADD_ITEM: ['Thêm món', 'primary'],
  REMOVE_ITEM: ['Bớt món', 'warning'],
  APPLY_DISCOUNT: ['Đổi mã giảm giá', 'warning'],
  PAY: ['Thanh toán', 'success'],
  CANCEL: ['Hủy', 'danger'],
  ACCEPT: ['Duyệt', 'success'],
  REJECT: ['Từ chối', 'danger'],
  LOCK: ['Khóa', 'danger'],
  UNLOCK: ['Mở khóa', 'success'],
  UPDATE_PROFILE: ['Sửa thông tin cá nhân', 'primary'],
  CHANGE_PASSWORD: ['Đổi mật khẩu', 'warning'],
  RESET_PASSWORD: ['Đặt lại mật khẩu qua email', 'warning'],
  LOGIN: ['Đăng nhập', 'success'],
  LOGIN_FAILED: ['Đăng nhập thất bại', 'danger'],
  // Tên dùng trong các bản ghi cũ
  'TẠO MỚI GIẢM GIÁ': ['Thêm mới', 'success'],
  'CẬP NHẬT GIẢM GIÁ': ['Chỉnh sửa', 'primary'],
  'XÓA GIẢM GIÁ': ['Xóa', 'danger'],
};
const TABLES = {
  Category: 'Loại món ăn',
  MenuItem: 'Món ăn',
  DiningTable: 'Bàn ăn',
  Discount: 'Giảm giá',
  discounts: 'Giảm giá',
  Order: 'Hóa đơn',
  Reservation: 'Đặt bàn',
  User: 'Tài khoản',
};
const FIELDS = {
  name: 'Tên',
  tableName: 'Tên bàn',
  tableCode: 'Mã bàn',
  capacity: 'Sức chứa',
  zone: 'Khu vực',
  table: 'Bàn',
  customerName: 'Khách hàng',
  fullName: 'Họ tên',
  username: 'Tên đăng nhập',
  role: 'Chức vụ',
  phone: 'Số điện thoại',
  email: 'Email',
  category: 'Loại món',
  price: 'Giá bán',
  status: 'Trạng thái',
  items: 'Món đã gọi',
  totalAmount: 'Tổng tiền',
  discount: 'Giảm giá',
  finalAmount: 'Phải trả',
  paymentMethod: 'Hình thức thanh toán',
  discountPercent: 'Phần trăm giảm',
  startTime: 'Bắt đầu',
  endTime: 'Kết thúc',
  guestCount: 'Số khách',
  reservationTime: 'Giờ đến',
  note: 'Ghi chú',
  reason: 'Lý do',
  isActive: 'Đang áp dụng',
  isAvailable: 'Còn phục vụ',
  displayOrder: 'Thứ tự hiển thị',
  description: 'Mô tả',
  ingredients: 'Thành phần',
  allergens: 'Chất gây dị ứng',
  spiceLevel: 'Độ cay',
  isVegetarian: 'Món chay',
  servingSize: 'Số người ăn',
  imageUrl: 'Ảnh',
  staff: 'Nhân viên',
  source: 'Nguồn đặt',
  createdAt: 'Tạo lúc',
  closedAt: 'Đóng lúc',
};
const FIELD_ORDER = Object.keys(FIELDS);
const HIDDEN = new Set(['categoryId', 'itemId', 'tableId', 'discountId', 'orderId', 'reservationId', 'userId', 'hasPendingPayment']);
const MONEY = new Set(['price', 'totalAmount', 'finalAmount']);
const STATUSES = { Order: ORDER_STATUS, DiningTable: TABLE_STATUS, Reservation: { ...RESERVATION_STATUS, CANCELLED: ['Đã hủy'] } };
const VALUES = {
  role: ROLE_LABELS,
  paymentMethod: { CASH: 'Tiền mặt', TRANSFER: 'Chuyển khoản' },
  source: { WEB: 'Trang web', AI: 'Trợ lý AI', STAFF: 'Nhân viên đặt hộ' },
};

export const auditAction = (action) => ACTIONS[action] ?? [action, 'primary'];
export const auditTable = (tableName) => TABLES[tableName] ?? tableName;

function display(tableName, field, value) {
  if (value === null || value === undefined || value === '') return '—';
  if (Array.isArray(value)) return value.length ? value.join('\n') : '—';
  if (typeof value === 'object') return value.name ?? value.tableName ?? value.fullName ?? JSON.stringify(value);
  if (field === 'status' && typeof value === 'boolean') return value ? 'Hoạt động' : 'Đã khóa';
  if (typeof value === 'boolean') return value ? 'Có' : 'Không';
  if (field === 'status') return STATUSES[tableName]?.[value]?.[0] ?? value;
  if (MONEY.has(field)) return formatMoney(value);
  if (field === 'discountPercent') return `${value}%`;
  if (typeof value === 'string' && /^\d{4}-\d\d-\d\dT/.test(value)) return formatDateTime(value);
  return VALUES[field]?.[value] ?? String(value);
}

const parse = (raw) => {
  try {
    return JSON.parse(raw) ?? null;
  } catch {
    return null;
  }
};

const rank = (field) => (FIELD_ORDER.includes(field) ? FIELD_ORDER.indexOf(field) : FIELD_ORDER.length);

/** So sánh hai bản JSON của một dòng nhật ký. Dòng có thay đổi được xếp lên đầu. */
export function auditDiff({ tableName, oldValue, newValue }) {
  const before = parse(oldValue);
  const after = parse(newValue);
  const rows = [...new Set([...Object.keys(before ?? {}), ...Object.keys(after ?? {})])]
    .filter((field) => !HIDDEN.has(field))
    .map((field) => {
      const old = display(tableName, field, before?.[field]);
      const current = display(tableName, field, after?.[field]);
      return { field, label: FIELDS[field] ?? field, old, current, changed: Boolean(before && after) && old !== current };
    })
    .filter((row) => row.old !== '—' || row.current !== '—')
    .sort((a, b) => b.changed - a.changed || rank(a.field) - rank(b.field));
  return { rows, hasOld: before !== null, hasNew: after !== null, changed: rows.some((row) => row.changed) };
}
