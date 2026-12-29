import { request } from './api.js';

/** context: 'WEB' (khách xem trang web) hoặc 'TABLE' (khách đã đăng nhập bàn). */
export const sendChatMessage = (context, message) => request('/api/ai/chat', { method: 'POST', json: { context, message } });
export const resetChat = (context) => request('/api/ai/reset', { method: 'POST', params: { context } });
