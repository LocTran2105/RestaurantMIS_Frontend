import { useAuth } from '../../contexts/AuthContext.jsx';
import { ConfirmDialog } from './Dialogs.jsx';

/** Đăng xuất xong, ProtectedRoute tự chuyển về trang đăng nhập. */
export default function LogoutDialog({ onClose, onError }) {
  const { logout } = useAuth();
  return (
    <ConfirmDialog
      title="Đăng xuất"
      message="Bạn có chắc chắn muốn đăng xuất?"
      icon="fa-sign-out-alt text-danger"
      confirmText="Đăng xuất"
      confirmClass="btn-danger"
      onConfirm={() => logout().catch((error) => onError?.(error))}
      onClose={onClose}
    />
  );
}
