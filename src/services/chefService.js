import { request, requestAction } from './api.js';

export const getKitchenOrders = () => request('/chef/api/items');
export const updateItemStatus = (detailId, status) =>
  requestAction(`/chef/api/update-status/${detailId}`, { params: { status } });
