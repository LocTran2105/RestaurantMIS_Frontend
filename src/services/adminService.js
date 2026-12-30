import { request, requestAction } from './api.js';

const BASE = '/admin/api';

/** list / get / save / remove cho các module CRUD có cùng quy ước URL. */
const crud = (name) => ({
  list: (params) => request(`${BASE}/${name}`, { params }),
  get: (id) => request(`${BASE}/${name}/edit/${id}`),
  save: (form) => requestAction(`${BASE}/${name}/save`, { form }),
  remove: (id) => requestAction(`${BASE}/${name}/delete/${id}`, { method: 'DELETE' }),
});

export const categoryApi = crud('categories');
export const discountApi = crud('discounts');
export const staffApi = {
  ...crud('staff'),
  setActive: (id, active) => requestAction(`${BASE}/staff/status/${id}`, { params: { active } }),
};

/** Thông tin của chính admin đang đăng nhập. */
export const profileApi = {
  get: () => request(`${BASE}/profile`),
  save: (json) => request(`${BASE}/profile`, { method: 'POST', json }),
  changePassword: (json) => request(`${BASE}/profile/password`, { method: 'POST', json }),
};

export const dishApi = {
  ...crud('dishes'),
  save: ({ imageFile, categoryId, ...fields }) => {
    const body = new FormData();
    Object.entries(fields).forEach(([key, value]) => {
      if (value !== '' && value !== null && value !== undefined) body.append(key, value);
    });
    body.append('category.categoryId', categoryId);
    // Backend bắt buộc có phần imageFile; file rỗng nghĩa là giữ ảnh cũ
    if (imageFile) body.append('imageFile', imageFile);
    else body.append('imageFile', new Blob([]), '');
    return requestAction(`${BASE}/dishes/save`, { body });
  },
};

export const tableApi = {
  ...crud('tables'),
  all: () => request(`${BASE}/tables/all`),
  getReservation: (tableId) => request(`${BASE}/tables/reservation/${tableId}`),
};

export const orderApi = {
  list: (params) => request(`${BASE}/orders`, { params }),
  create: (tableId) => requestAction(`${BASE}/orders/create`, { params: { tableId } }),
  get: (orderId) => request(`${BASE}/orders/${orderId}`),
  details: (orderId) => request(`${BASE}/orders/details/${orderId}`),
  menuItems: () => request(`${BASE}/orders/menu-items`),
  activeDiscounts: () => request(`${BASE}/orders/active-discounts`),
  addItem: (params) => requestAction(`${BASE}/orders/add-item`, { params }),
  removeItem: (params) => requestAction(`${BASE}/orders/remove-item`, { params }),
  pay: (params) => requestAction(`${BASE}/orders/pay`, { params }),
  cancel: (orderId) => requestAction(`${BASE}/orders/cancel`, { params: { orderId } }),
};

export const reservationApi = {
  list: (params) => request(`${BASE}/reservations`, { params }),
  accept: (form) => requestAction(`${BASE}/reservations/accept`, { form }),
  reject: (form) => requestAction(`${BASE}/reservations/reject`, { form }),
  countPending: () => request(`${BASE}/reservations/count-pending`),
};

export const getAuditLogs = (params) => request(`${BASE}/audit-logs`, { params });
export const getDashboard = (params) => request(`${BASE}/dashboard`, { params });
