import { request } from './api.js';

export const login = (username, password) =>
  request('/auth/api/login', { method: 'POST', json: { username, password } });
export const logout = () => request('/auth/api/logout', { method: 'POST' });
export const getCurrentUser = () => request('/auth/api/me');
export const ping = () => request('/auth/api/ping');
export const forgotPassword = (email) =>
  request('/auth/api/forgot-password', { method: 'POST', json: { email } });
export const validateResetToken = (token) =>
  request('/auth/api/reset-password/validate', { params: { token } });
export const resetPassword = (token, password) =>
  request('/auth/api/reset-password', { method: 'POST', json: { token, password } });
