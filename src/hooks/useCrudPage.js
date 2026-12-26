import { useState } from 'react';
import { useDialogs } from './useDialogs.jsx';

/** Luồng thêm / sửa / xóa dùng chung cho các trang quản trị. */
export function useCrudPage(api, list) {
  const { dialogs, notify, confirm } = useDialogs();
  const [editing, setEditing] = useState(null); // null: đóng form; {}: thêm mới; có dữ liệu: sửa

  const openEdit = async (id) => {
    try {
      setEditing(await api.get(id));
    } catch (error) {
      notify('warning', 'Không lấy được dữ liệu', error.message);
    }
  };

  const save = async (form) => {
    await api.save(form);
    setEditing(null);
    list.reload();
  };

  /** failMessage dùng khi server chỉ trả lỗi chung (ví dụ vướng khóa ngoại). */
  const askDelete = (id, message, failMessage) =>
    confirm({
      title: 'Xác nhận xóa',
      message,
      icon: 'fa-trash-alt text-danger',
      confirmText: 'Xóa',
      confirmClass: 'btn-danger',
      onConfirm: async () => {
        try {
          await api.remove(id);
          list.reloadAfterDelete();
        } catch (error) {
          const generic = error.status === 500 || error.message === 'error';
          notify('warning', 'Không thể xóa', generic && failMessage ? failMessage : error.message);
        }
      },
    });

  return { dialogs, notify, confirm, editing, openCreate: () => setEditing({}), openEdit, closeForm: () => setEditing(null), save, askDelete };
}
