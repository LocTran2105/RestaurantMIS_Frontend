import { useCallback, useState } from 'react';
import { useAsyncData } from './useAsyncData.js';

/** Danh sách có bộ lọc + phân trang. `filters` là giá trị đang nhập, chỉ áp dụng khi gọi search(). */
export function usePagedList(fetchPage, initialFilters) {
  const [filters, setFilters] = useState(initialFilters);
  const [query, setQuery] = useState({ page: 0, ...initialFilters });
  const load = useCallback(() => fetchPage(query), [fetchPage, query]);
  const { data, error, loading, reload } = useAsyncData(load);

  const search = (changes = {}) => {
    const next = { ...filters, ...changes };
    setFilters(next);
    setQuery({ page: 0, ...next });
  };
  const setFilter = (name, value) => setFilters((current) => ({ ...current, [name]: value }));
  const goToPage = (page) => setQuery((current) => ({ ...current, page }));

  // Xóa dòng cuối cùng của trang thì lùi về trang trước
  const reloadAfterDelete = () => {
    if (data?.content.length === 1 && query.page > 0) goToPage(query.page - 1);
    else reload();
  };

  return {
    rows: data?.content ?? [],
    page: query.page,
    totalPages: data?.totalPages ?? 0,
    totalElements: data?.totalElements ?? 0,
    loaded: data !== null,
    loading,
    error,
    filters,
    setFilter,
    search,
    reset: () => search(initialFilters),
    goToPage,
    reload,
    reloadAfterDelete,
  };
}
