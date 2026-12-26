export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/$/, '');

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

let onUnauthorized = null;

/** Đăng ký hàm chạy khi phiên đăng nhập của nhân viên hết hạn. */
export function setUnauthorizedHandler(handler) {
  onUnauthorized = handler;
}

const isEmpty = (value) => value === undefined || value === null || value === '';

function buildUrl(path, params) {
  const query = new URLSearchParams();
  Object.entries(params ?? {}).forEach(([key, value]) => {
    if (!isEmpty(value)) query.append(key, value);
  });
  const queryString = query.toString();
  return API_BASE_URL + path + (queryString ? `?${queryString}` : '');
}

// Backend cũ trả chuỗi trần ("success", thông báo lỗi), API mới trả JSON
function parseBody(text) {
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

/**
 * @param {string} path
 * @param {{method?: string, params?: object, json?: object, form?: object, body?: BodyInit}} options
 *   json: gửi JSON; form: gửi x-www-form-urlencoded (bỏ qua trường rỗng); body: gửi nguyên trạng (FormData)
 */
export async function request(path, { method = 'GET', params, json, form, body } = {}) {
  const headers = { Accept: 'application/json, text/plain, */*' };
  let payload = body;
  if (json) {
    headers['Content-Type'] = 'application/json';
    payload = JSON.stringify(json);
  } else if (form) {
    payload = new URLSearchParams(Object.entries(form).filter(([, value]) => !isEmpty(value)));
  }

  let response;
  try {
    response = await fetch(buildUrl(path, params), {
      method,
      headers,
      body: payload,
      credentials: 'include',
    });
  } catch {
    throw new ApiError('Không thể kết nối đến máy chủ!', 0);
  }

  const data = parseBody(await response.text());
  if (!response.ok) {
    if (response.status === 401 && /^\/(admin|waiter|chef)\//.test(path)) onUnauthorized?.();
    const message = typeof data === 'string' ? data : data?.message;
    throw new ApiError(message || 'Đã xảy ra lỗi hệ thống!', response.status);
  }
  return data;
}

/** Một số endpoint trả HTTP 200 kể cả khi lỗi, chỉ chuỗi "success" mới là thành công. */
export async function requestAction(path, options) {
  const data = await request(path, { method: 'POST', ...options });
  if (data !== 'success') throw new ApiError(String(data ?? 'Đã xảy ra lỗi hệ thống!'), 200);
}
