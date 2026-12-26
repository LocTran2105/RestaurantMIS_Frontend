import { request, requestAction } from './api.js';

const BASE = '/waiter/api';

export const getTables = (params) => request(`${BASE}/tables`, { params });
export const getMenuItems = () => request(`${BASE}/menu-items`);
export const getCategories = () => request(`${BASE}/categories/list`);
export const getActiveDiscounts = () => request(`${BASE}/discounts/active`);

export const getActiveOrder = (tableId) => request(`${BASE}/orders/active-by-table/${tableId}`);
export const getOrder = (orderId) => request(`${BASE}/orders/get/${orderId}`);
export const getOrderDetails = (orderId) => request(`${BASE}/orders/details/${orderId}`);
export const createOrder = (tableId) =>
  requestAction(`${BASE}/orders/create-from-table`, { params: { tableId } });
export const cancelOrder = (tableId) => requestAction(`${BASE}/orders/cancel`, { params: { tableId } });
export const addItem = (orderId, itemId, quantity = 1) =>
  requestAction(`${BASE}/orders/add-item`, { params: { orderId, itemId, quantity } });
export const removeItem = (detailId) =>
  requestAction(`${BASE}/orders/remove-item`, { params: { detailId } });
export const applyDiscount = (orderId, discountId) =>
  requestAction(`${BASE}/orders/apply-discount`, { params: { orderId, discountId } });
export const payOrder = (orderId, method) =>
  requestAction(`${BASE}/orders/pay`, { params: { orderId, method } });

export const getReservation = (tableId) => request(`${BASE}/reservations/by-table/${tableId}`);
export const quickReserve = (form) => requestAction(`${BASE}/reservations/quick-reserve`, { form });
export const cancelReservation = (tableId) =>
  requestAction(`${BASE}/reservations/cancel`, { params: { tableId } });
