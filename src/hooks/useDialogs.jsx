import { useCallback, useState } from 'react';
import { ConfirmDialog, NoticeDialog } from '../components/common/Dialogs.jsx';

/** Thay cho các modal cảnh báo / thành công / xác nhận lặp lại ở từng trang cũ. */
export function useDialogs() {
  const [notice, setNotice] = useState(null);
  const [confirmation, setConfirmation] = useState(null);

  const notify = useCallback((type, title, message, onClose) => {
    setNotice({ type, title, message, onClose });
  }, []);
  const confirm = useCallback((options) => setConfirmation(options), []);

  const closeNotice = () => {
    setNotice(null);
    notice?.onClose?.();
  };

  const dialogs = (
    <>
      {confirmation && <ConfirmDialog {...confirmation} onClose={() => setConfirmation(null)} />}
      {notice && <NoticeDialog {...notice} onClose={closeNotice} />}
    </>
  );
  return { dialogs, notify, confirm };
}
