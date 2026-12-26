import { request, requestAction } from './api.js';

const BASE = '/table/api';

export const loginTable = (json) => request(`${BASE}/login`, { method: 'POST', json });
/** Trả null nếu khách chưa đăng nhập bàn. */
export const getTableSession = () => request(`${BASE}/session`);
export const getCart = () => request(`${BASE}/cart`);
export const updateCart = (itemId, qtyChange) =>
  requestAction(`${BASE}/cart/update`, { params: { itemId, qtyChange } });
export const updateCartNote = (itemId, note) =>
  requestAction(`${BASE}/cart/note`, { body: new URLSearchParams({ itemId, note }) });
export const submitCart = () => requestAction(`${BASE}/cart/submit`);
export const getBill = () => request(`${BASE}/bill`);
export const requestCheckout = () => requestAction(`${BASE}/checkout`);
