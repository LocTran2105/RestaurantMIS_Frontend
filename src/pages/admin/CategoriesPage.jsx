import FormModal, { Field, Switch } from '../../components/admin/FormModal.jsx';
import { AddButton, ListTable, PageHeader, RefreshButton, RowActions, SearchBox } from '../../components/admin/ListTools.jsx';
import { StatusBadge } from '../../components/common/Status.jsx';
import { useCrudPage } from '../../hooks/useCrudPage.js';
import { usePagedList } from '../../hooks/usePagedList.js';
import { categoryApi } from '../../services/adminService.js';
import { REQUIRED_TEXT } from '../../utils/validation.js';

const NO_FILTERS = { keyword: '' };
const COLUMNS = [['Tên loại món', 'ps-4'], ['Trạng thái'], ['Hành động', 'text-end pe-4']];

export default function CategoriesPage() {
  const list = usePagedList(categoryApi.list, NO_FILTERS);
  const page = useCrudPage(categoryApi, list);
  const { editing } = page;

  return (
    <>
      <PageHeader title="Quản lý loại món ăn" text="Danh mục thực đơn">
        <RefreshButton onClick={list.reset} />
        <SearchBox list={list} placeholder="Tìm danh mục" />
        <AddButton onClick={page.openCreate}>Thêm loại mới</AddButton>
      </PageHeader>

      <ListTable
        list={list}
        columns={COLUMNS}
        emptyText="Không tìm thấy loại món ăn nào."
        renderRow={(category) => (
          <tr key={category.categoryId}>
            <td className="ps-4 fw-bold text-dark">{category.name}</td>
            <td><StatusBadge status={category.isActive ? ['Hoạt động', 'success'] : ['Tạm dừng', 'danger']} /></td>
            <td className="text-end pe-4 text-nowrap">
              <RowActions
                onEdit={() => page.openEdit(category.categoryId)}
                onDelete={() => page.askDelete(category.categoryId, `Xóa loại món "${category.name}"? Dữ liệu không thể khôi phục.`, 'Không thể xóa vì danh mục đang chứa món ăn.')}
              />
            </td>
          </tr>
        )}
      />

      {editing && (
        <FormModal
          title={editing.categoryId ? 'Cập nhật loại món' : 'Thêm loại món ăn mới'}
          onClose={page.closeForm}
          onSubmit={(data) =>
            page.save({
              categoryId: editing.categoryId,
              displayOrder: editing.displayOrder ?? 0,
              name: data.name.trim(),
              isActive: 'isActive' in data,
            })
          }
        >
          <Field label="Tên danh mục" name="name" defaultValue={editing.name} maxLength={100} {...REQUIRED_TEXT} />
          <Switch label="Cho phép hoạt động" name="isActive" defaultChecked={editing.isActive ?? true} />
        </FormModal>
      )}
      {page.dialogs}
    </>
  );
}
