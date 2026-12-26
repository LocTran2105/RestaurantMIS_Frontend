import { API_BASE_URL } from '../services/api.js';

const pad = (n) => String(n).padStart(2, '0');

/** 35000 -> "35,000" (giống #numbers.formatDecimal của bản cũ) */
export const formatNumber = (value) => Math.round(Number(value) || 0).toLocaleString('en-US');
export const formatMoney = (value) => `${formatNumber(value)}đ`;

// Backend trả LocalDateTime dạng "2026-04-03T18:30:05", không kèm múi giờ nên cắt chuỗi, không qua Date
const splitDateTime = (value) => {
  const [date = '', time = ''] = String(value ?? '').split('T');
  const [year, month, day] = date.split('-');
  return { date: day ? `${day}/${month}/${year}` : '', time: time.slice(0, 8) };
};
export const formatDate = (value) => splitDateTime(value).date;
export const formatTime = (value) => splitDateTime(value).time.slice(0, 5);
export const formatTimeWithSeconds = (value) => {
  const { time } = splitDateTime(value);
  return time.length === 5 ? `${time}:00` : time;
};
export const formatDateTime = (value) => `${formatDate(value)} ${formatTime(value)}`.trim();
export const formatTimeDate = (value) => `${formatTime(value)} ${formatDate(value)}`.trim();

/** Giờ địa phương, dùng cho input date / time / datetime-local */
export const toDateInput = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const toTimeInput = (d) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
export const toDateTimeInput = (d) => `${toDateInput(d)}T${toTimeInput(d)}`;

const PLACEHOLDER_IMAGE = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="220"><rect width="100%" height="100%" fill="#e2e8f0"/><text x="50%" y="50%" fill="#64748b" font-family="sans-serif" font-size="22" text-anchor="middle" dominant-baseline="middle">No Image</text></svg>',
)}`;

/** Ảnh upload được backend phục vụ tại /uploads/**, ảnh ngoài giữ nguyên URL */
export function imageSrc(url) {
  if (!url) return PLACEHOLDER_IMAGE;
  if (/^(https?:|data:|blob:)/.test(url)) return url;
  return `${API_BASE_URL}/${url.replace(/^\//, '')}`;
}

export function handleImageError(event) {
  if (event.currentTarget.src !== PLACEHOLDER_IMAGE) event.currentTarget.src = PLACEHOLDER_IMAGE;
}
