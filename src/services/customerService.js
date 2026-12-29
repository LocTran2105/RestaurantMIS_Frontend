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
/** Trả [{ itemId, error }] theo đúng thứ tự gửi lên; error null là thành công. */
export const applyCartChanges = (changes) => request(`${BASE}/cart/apply`, { method: 'POST', json: changes });
export const submitCart = () => requestAction(`${BASE}/cart/submit`);
export const getBill = () => request(`${BASE}/bill`);
export const requestCheckout = () => requestAction(`${BASE}/checkout`);
