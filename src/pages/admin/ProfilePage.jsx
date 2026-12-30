import { useState } from 'react';
import { Field } from '../../components/admin/FormModal.jsx';
import { PageHeader } from '../../components/admin/ListTools.jsx';
import { LoadError, Loading } from '../../components/common/Status.jsx';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { useAsyncData } from '../../hooks/useAsyncData.js';
import { profileApi } from '../../services/adminService.js';
import { ROLE_LABELS } from '../../utils/labels.js';
import { REQUIRED_TEXT } from '../../utils/validation.js';

/** onSubmit trả về thông báo thành công, hoặc ném lỗi; lỗi thì dữ liệu đang nhập được giữ nguyên. */
function FormCard({ title, icon, submitText, onSubmit, children }) {
  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState(null);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    setSaving(true);
    setResult(null);
    try {
      setResult({ ok: true, text: await onSubmit(Object.fromEntries(new FormData(form)), form) });
    } catch (error) {
      setResult({ ok: false, text: error.message });
    }
    setSaving(false);
  };

  return (
    <div className="col-lg-6">
      <form className="card border-0 shadow-sm rounded-4 h-100" onSubmit={handleSubmit}>
        <div className="card-body p-4 d-flex flex-column">
          <h5 className="fw-bold mb-4"><i className={`fas ${icon} me-2`} />{title}</h5>
          {result && <div className={`alert alert-${result.ok ? 'success' : 'danger'} small py-2`} role={result.ok ? 'status' : 'alert'}>{result.text}</div>}
          {children}
          <button type="submit" className="btn btn-primary rounded-pill px-4 fw-bold mt-auto align-self-start" disabled={saving}>
            {saving ? <><i className="fas fa-spinner fa-spin me-2" />Đang lưu</> : submitText}
          </button>
        </div>
      </form>
    </div>
  );
}

export default function ProfilePage() {
  const { loadUser } = useAuth();
  const { data: profile, error, reload } = useAsyncData(profileApi.get);

  const saveProfile = async ({ fullName, email, phone }) => {
    await profileApi.save({ fullName, email, phone });
    await loadUser(); // cập nhật tên hiển thị ở thanh bên
    return 'Đã lưu thông tin cá nhân.';
  };

  const changePassword = async ({ currentPassword, newPassword, confirmPassword }, form) => {
    if (newPassword !== confirmPassword) throw new Error('Mật khẩu nhập lại không khớp!');
    await profileApi.changePassword({ currentPassword, newPassword });
    form.reset();
    return 'Đã đổi mật khẩu. Các thiết bị khác đang đăng nhập tài khoản này sẽ phải đăng nhập lại.';
  };

  if (error) return <LoadError error={error} onRetry={reload} />;
  if (!profile) return <Loading />;
  return (
    <>
      <PageHeader title="Thông tin cá nhân" text="Chỉnh sửa thông tin và mật khẩu của tài khoản đang đăng nhập" />
      <div className="row g-4">
        <FormCard title="Thông tin tài khoản" icon="fa-id-card" submitText="Lưu thông tin" onSubmit={saveProfile}>
          <div className="row">
            <Field className="col-sm-6 mb-3" label="Tên đăng nhập" name="username" defaultValue={profile.username} disabled />
            <Field className="col-sm-6 mb-3" label="Chức vụ" name="role" defaultValue={ROLE_LABELS[profile.role]} disabled />
          </div>
          <Field label="Họ và Tên" name="fullName" defaultValue={profile.fullName} maxLength={100} autoComplete="name" {...REQUIRED_TEXT} />
          <Field label="Email" name="email" type="email" defaultValue={profile.email} maxLength={100} autoComplete="email" required />
          <Field className="mb-4" label="Số điện thoại" name="phone" type="tel" defaultValue={profile.phone ?? ''} maxLength={11} autoComplete="tel" />
        </FormCard>

        <FormCard title="Đổi mật khẩu" icon="fa-lock" submitText="Đổi mật khẩu" onSubmit={changePassword}>
          <Field label="Mật khẩu hiện tại" name="currentPassword" type="password" autoComplete="current-password" required />
          <Field label="Mật khẩu mới" name="newPassword" type="password" placeholder="Ít nhất 6 ký tự" minLength={6} maxLength={72} autoComplete="new-password" required />
          <Field className="mb-4" label="Nhập lại mật khẩu mới" name="confirmPassword" type="password" autoComplete="new-password" required />
        </FormCard>
      </div>
    </>
  );
}
