import FormModal, { Field, Switch } from '../../components/admin/FormModal.jsx';
import { AddButton, FilterSelect, ListTable, PageHeader, RefreshButton, RowActions, SearchBox } from '../../components/admin/ListTools.jsx';
import { StatusBadge } from '../../components/common/Status.jsx';
import { useCrudPage } from '../../hooks/useCrudPage.js';
import { usePagedList } from '../../hooks/usePagedList.js';
import { staffApi } from '../../services/adminService.js';
import { ROLE_LABELS } from '../../utils/labels.js';

const NO_FILTERS = { keyword: '', role: '' };
const COLUMNS = [['Nhân viên', 'ps-4'], ['Tài khoản'], ['Chức vụ'], ['Liên hệ'], ['Trạng thái'], ['Thao tác', 'text-end pe-4']];
const ROLE_OPTIONS = Object.entries(ROLE_LABELS);

export default function StaffPage() {
  const list = usePagedList(staffApi.list, NO_FILTERS);
  const page = useCrudPage(staffApi, list);
  const { editing } = page;
  const isNew = !editing?.userId;

  return (
    <>
      <PageHeader title="Quản lý nhân viên" text="Quản lý tài khoản và quyền truy cập">
        <RefreshButton onClick={list.reset} />
        <FilterSelect list={list} name="role" options={ROLE_OPTIONS} width={160} />
        <SearchBox list={list} placeholder="Tên nhân viên..." />
        <AddButton icon="fa-user-plus" onClick={page.openCreate}>Thêm nhân viên</AddButton>
      </PageHeader>

      <ListTable
        list={list}
        columns={COLUMNS}
        emptyText="Không tìm thấy nhân viên nào."
        renderRow={(user) => (
          <tr key={user.userId}>
            <td className="ps-4">
              <div className="fw-bold">{user.fullName}</div>
              <div className="small text-muted">ID: {user.userId}</div>
            </td>
            <td className="small">
              <div><strong>User:</strong> {user.username}</div>
              <div className="text-muted"><strong>Pass:</strong> ********</div>
            </td>
            <td><span className="badge bg-primary-subtle text-primary border border-primary-subtle px-3">{ROLE_LABELS[user.role]}</span></td>
            <td className="small">
              <div>{user.email}</div>
              <div>{user.phone}</div>
            </td>
            <td><StatusBadge status={user.status ? ['Hoạt động', 'success'] : ['Khóa', 'danger']} /></td>
            <td className="text-end pe-4 text-nowrap">
              <RowActions
                onEdit={() => page.openEdit(user.userId)}
                onDelete={() => page.askDelete(user.userId, `Bạn có chắc chắn muốn xóa "${user.fullName}" khỏi hệ thống?`, 'Không thể xóa! Nhân viên này đang có dữ liệu ràng buộc.')}
              />
            </td>
          </tr>
        )}
      />

      {editing && (
        <FormModal
          title={isNew ? 'Thêm nhân viên mới' : 'Cập nhật nhân viên'}
          submitText="Lưu nhân viên"
          onClose={page.closeForm}
          onSubmit={(data) => page.save({ ...data, phone: data.phone.trim(), userId: editing.userId, status: 'status' in data })}
        >
          <div className="row">
            <Field className="col-md-6 mb-3" label="Username" name="username" defaultValue={editing.username} maxLength={50} readOnly={!isNew} autoComplete="off" required />
            <Field className="col-md-6 mb-3" label="Password" name="password" type="password" placeholder={isNew ? '' : 'Để trống nếu không đổi'} autoComplete="new-password" required={isNew} />
          </div>
          <Field label="Họ và Tên" name="fullName" defaultValue={editing.fullName} maxLength={100} required />
          <Field label="Chức vụ" name="role" as="select" defaultValue={editing.role}>
            {ROLE_OPTIONS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </Field>
          <div className="row">
            <Field className="col-md-6 mb-3" label="Email" name="email" type="email" defaultValue={editing.email} maxLength={100} required />
            <Field className="col-md-6 mb-3" label="SĐT" name="phone" defaultValue={editing.phone ?? ''} maxLength={20} />
          </div>
          <Switch label="Cho phép đăng nhập" name="status" defaultChecked={editing.status ?? true} />
        </FormModal>
      )}
      {page.dialogs}
    </>
  );
}
