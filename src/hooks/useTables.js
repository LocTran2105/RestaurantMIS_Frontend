import { useCallback, useState } from 'react';
import { getTables } from '../services/waiterService.js';
import { useAsyncData } from './useAsyncData.js';

/** Sơ đồ bàn của phục vụ kèm bộ lọc; bộ lọc được giữ khi có cập nhật real-time. */
export function useTables() {
  const [query, setQuery] = useState({ keyword: '', status: '' });
  const load = useCallback(() => getTables(query), [query]);
  const { data, error, loading, reload } = useAsyncData(load);
  const search = (changes) => setQuery((current) => ({ ...current, ...changes }));
  return { data, error, loading, reload, query, search };
}
