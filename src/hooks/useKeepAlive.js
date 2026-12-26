import { useEffect } from 'react';
import { ping } from '../services/authService.js';

/** Cứ 15 phút gọi server một lần để phiên đăng nhập không bị hủy. */
export function useKeepAlive() {
  useEffect(() => {
    const timer = setInterval(() => ping().catch(() => {}), 15 * 60 * 1000);
    return () => clearInterval(timer);
  }, []);
}
