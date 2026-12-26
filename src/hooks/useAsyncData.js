import { useCallback, useEffect, useState } from 'react';

/**
 * Tải dữ liệu và theo dõi loading / error. `load` phải ổn định (hàm module hoặc useCallback).
 * Khi tải lại, dữ liệu cũ vẫn được giữ để giao diện không nhấp nháy.
 */
export function useAsyncData(load) {
  const [requestId, setRequestId] = useState(0);
  const [state, setState] = useState({ data: null, error: null, settled: null });

  useEffect(() => {
    let active = true;
    const settled = { load, requestId };
    load().then(
      (data) => active && setState({ data, error: null, settled }),
      (error) => active && setState((previous) => ({ ...previous, error, settled })),
    );
    return () => {
      active = false;
    };
  }, [load, requestId]);

  const reload = useCallback(() => setRequestId((id) => id + 1), []);
  const loading = state.settled?.load !== load || state.settled?.requestId !== requestId;
  return { data: state.data, error: state.error, loading, reload };
}
