import FormModal, { Field, Switch } from '../../components/admin/FormModal.jsx';
import { AddButton, FilterSelect, ListTable, PageHeader, RefreshButton, RowActions, SearchBox } from '../../components/admin/ListTools.jsx';
import { StatusBadge } from '../../components/common/Status.jsx';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { useCrudPage } from '../../hooks/useCrudPage.js';
import { usePagedList } from '../../hooks/usePagedList.js';
import { staffApi } from '../../services/adminService.js';
import { ROLE_LABELS } from '../../utils/labels.js';
import { REQUIRED_TEXT } from '../../utils/validation.js';

const NO_FILTERS = { keyword: '', role: '', status: '' };
const COLUMNS = [['Họ tên', 'ps-4'], ['Tên đăng nhập'], ['Chức vụ'], ['Liên hệ'], ['Trạng thái'], ['Thao tác', 'text-end pe-4']];
const ROLE_OPTIONS = Object.entries(ROLE_LABELS);
const STATUS_OPTIONS = [['true', 'Hoạt động'], ['false', 'Đã khóa']];

export default function StaffPage() {
  const { user: me, loadUser } = useAuth();
  const list = usePagedList(staffApi.list, NO_FILTERS);
  const page = useCrudPage(staffApi, list);
  const { editing } = page;
  const isNew = !editing?.userId;
  const isSelf = editing?.userId === me.userId;

  const save = async (data) => {
    await page.save({
      ...data,
      phone: data.phone.trim(),
      userId: editing.userId,
      // Ô bị khóa không có trong FormData; admin không được tự khóa hay tự đổi chức vụ
      role: isSelf ? editing.role : data.role,
      status: isSelf || 'status' in data,
    });
    if (isSelf) await loadUser();
  };

  const askSetActive = (user) =>
    page.confirm({
      title: user.status ? 'Khóa tài khoản' : 'Mở khóa tài khoản',
      message: user.status
        ? `Khóa tài khoản "${user.username}"? Người này sẽ bị đăng xuất và không đăng nhập được cho đến khi mở khóa.`
        : `Cho phép "${user.username}" đăng nhập trở lại?`,
      icon: user.status ? 'fa-lock text-danger' : 'fa-lock-open text-success',
      confirmText: user.status ? 'Khóa' : 'Mở khóa',
      confirmClass: user.status ? 'btn-danger' : 'btn-success',
      onConfirm: async () => {
        try {
          await staffApi.setActive(user.userId, !user.status);
          list.reload();
        } catch (error) {
          page.notify('warning', 'Không thể cập nhật', error.message);
        }
      },
    });

  return (
    <>
      <PageHeader title="Quản lý tài khoản" text="Thêm, khóa và chỉnh sửa tài khoản nhân viên">
        <RefreshButton onClick={list.reset} />
        <FilterSelect list={list} name="role" options={ROLE_OPTIONS} allLabel="Mọi chức vụ" width={160} />
        <FilterSelect list={list} name="status" options={STATUS_OPTIONS} allLabel="Mọi trạng thái" width={165} />
        <SearchBox list={list} placeholder="Tên, email, SĐT..." />
        <AddButton icon="fa-user-plus" onClick={page.openCreate}>Thêm tài khoản</AddButton>
      </PageHeader>

      <ListTable
        list={list}
        columns={COLUMNS}
        emptyText="Không tìm thấy tài khoản nào."
        renderRow={(user) => (
          <tr key={user.userId}>
            <td className="ps-4">
              <div className="fw-bold">{user.fullName}{user.userId === me.userId && <span className="badge bg-secondary ms-2">Bạn</span>}</div>
              <div className="small text-muted">ID: {user.userId}</div>
            </td>
            <td className="fw-medium">{user.username}</td>
            <td><span className="badge bg-primary-subtle text-primary border border-primary-subtle px-3">{ROLE_LABELS[user.role]}</span></td>
            <td className="small">
              <div>{user.email}</div>
              <div>{user.phone}</div>
            </td>
            <td><StatusBadge status={user.status ? ['Hoạt động', 'success'] : ['Đã khóa', 'danger']} /></td>
            <td className="text-end pe-4 text-nowrap">
              <RowActions
                onEdit={() => page.openEdit(user.userId)}
                onDelete={user.userId === me.userId ? null : () => page.askDelete(user.userId, `Bạn có chắc chắn muốn xóa "${user.fullName}" khỏi hệ thống?`)}
              >
                {user.userId !== me.userId && (
                  <button
                    type="button"
                    className={`btn btn-sm btn-light border me-1 text-${user.status ? 'warning' : 'success'}`}
                    onClick={() => askSetActive(user)}
                    title={user.status ? 'Khóa' : 'Mở khóa'}
                    aria-label={user.status ? 'Khóa' : 'Mở khóa'}
                  >
                    <i className={`fas ${user.status ? 'fa-lock' : 'fa-lock-open'}`} />
                  </button>
                )}
              </RowActions>
            </td>
          </tr>
        )}
      />

      {editing && (
        <FormModal
          title={isNew ? 'Thêm tài khoản' : 'Chỉnh sửa tài khoản'}
          submitText="Lưu tài khoản"
          onClose={page.closeForm}
          onSubmit={save}
        >
          <div className="row">
            <Field className="col-md-6 mb-3" label="Tên đăng nhập" name="username" defaultValue={editing.username} maxLength={50} pattern={isNew ? '[A-Za-z0-9._\\-]{3,50}' : undefined} title="3-50 ký tự, chỉ gồm chữ không dấu, số và . _ -" readOnly={!isNew} autoComplete="off" required />
            <Field className="col-md-6 mb-3" label={isNew ? 'Mật khẩu' : 'Đặt mật khẩu mới'} name="password" type="password" minLength={6} maxLength={72} placeholder={isNew ? 'Ít nhất 6 ký tự' : 'Để trống nếu không đổi'} autoComplete="new-password" required={isNew} />
          </div>
          <Field label="Họ và Tên" name="fullName" defaultValue={editing.fullName} maxLength={100} {...REQUIRED_TEXT} />
          <Field label="Chức vụ" name="role" as="select" defaultValue={editing.role} disabled={isSelf}>
            {ROLE_OPTIONS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </Field>
          <div className="row">
            <Field className="col-md-6 mb-3" label="Email" name="email" type="email" defaultValue={editing.email} maxLength={100} required />
            <Field className="col-md-6 mb-3" label="SĐT" name="phone" type="tel" defaultValue={editing.phone ?? ''} maxLength={20} />
          </div>
          {!isSelf && <Switch label="Cho phép đăng nhập" name="status" defaultChecked={editing.status ?? true} />}
        </FormModal>
      )}
      {page.dialogs}
    </>
  );
}
