import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAsyncData } from './useAsyncData.js';

/** Dữ liệu của khách tại bàn; phiên bàn hết hiệu lực thì quay về trang đăng nhập bàn. */
export function useTableData(load, { redirect = true } = {}) {
  const navigate = useNavigate();
  const result = useAsyncData(load);
  const expired = result.error?.status === 401;
  useEffect(() => {
    if (expired && redirect) navigate('/table/login', { replace: true });
  }, [expired, redirect, navigate]);
  return { ...result, error: expired ? null : result.error };
}
