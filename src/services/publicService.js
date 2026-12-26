import { request, requestAction } from './api.js';

export const getMenuItems = (params) => request('/api/menu-items', { params });
export const getCategories = () => request('/api/categories');
export const submitReservation = (form) => requestAction('/reservation/submit', { form });
