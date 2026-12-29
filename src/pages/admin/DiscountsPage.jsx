import { useState } from 'react';
import FormModal, { Field, Switch } from '../../components/admin/FormModal.jsx';
import { AddButton, FilterSelect, ListTable, PageHeader, RefreshButton, RowActions, SearchBox } from '../../components/admin/ListTools.jsx';
import { StatusBadge } from '../../components/common/Status.jsx';
import { useCrudPage } from '../../hooks/useCrudPage.js';
import { usePagedList } from '../../hooks/usePagedList.js';
import { discountApi } from '../../services/adminService.js';
import { formatDateTime, toDateTimeInput } from '../../utils/format.js';

const NO_FILTERS = { keyword: '', startDate: '', endDate: '', isActive: '' };
const COLUMNS = [['Tên chương trình', 'ps-4'], ['% Giảm'], ['Thời gian áp dụng'], ['Trạng thái'], ['Thao tác', 'text-end pe-4']];

export default function DiscountsPage() {
  const list = usePagedList(discountApi.list, NO_FILTERS);
  const page = useCrudPage(discountApi, list);

  const dateFilter = (name, label) => (
    <input
      type="date"
      className="form-control form-control-sm border-0 shadow-none bg-transparent"
      title={label}
      aria-label={label}
      value={list.filters[name]}
      onChange={(event) => list.search({ [name]: event.target.value })}
    />
  );

  return (
    <>
      <PageHeader title="Chương trình giảm giá" text="Quản lý các chiến dịch ưu đãi">
        <RefreshButton onClick={list.reset} />
        <FilterSelect list={list} name="isActive" options={[['true', 'Đang chạy'], ['false', 'Đã tắt']]} width={140} />
        <div className="d-flex align-items-center bg-white rounded-pill shadow-sm border px-2">
          {dateFilter('startDate', 'Từ ngày')}
          <span className="text-muted mx-1">-</span>
          {dateFilter('endDate', 'Đến ngày')}
        </div>
        <SearchBox list={list} placeholder="Tên CT..." width={220} />
        <AddButton onClick={page.openCreate}>Tạo mới</AddButton>
      </PageHeader>

      <ListTable
        list={list}
        columns={COLUMNS}
        emptyText="Không tìm thấy mã giảm giá nào phù hợp."
        renderRow={(discount) => (
          <tr key={discount.discountId}>
            <td className="ps-4 fw-bold text-dark">{discount.name}</td>
            <td><span className="badge bg-primary px-3">{discount.discountPercent}%</span></td>
            <td className="small">
              <div><i className="far fa-clock me-1 text-success" /> Từ: {formatDateTime(discount.startTime)}</div>
              <div><i className="far fa-clock me-1 text-danger" /> Đến: {formatDateTime(discount.endTime)}</div>
            </td>
            <td><StatusBadge status={discount.isActive ? ['Đang chạy', 'success'] : ['Đã tắt', 'secondary']} /></td>
            <td className="text-end pe-4 text-nowrap">
              <RowActions
                onEdit={() => page.openEdit(discount.discountId)}
                onDelete={() => page.askDelete(discount.discountId, `Bạn có chắc chắn muốn xóa "${discount.name}" không?`)}
              />
            </td>
          </tr>
        )}
      />

      {page.editing && <DiscountForm discount={page.editing} onSave={page.save} onClose={page.closeForm} />}
      {page.dialogs}
    </>
  );
}

function DiscountForm({ discount, onSave, onClose }) {
  const isNew = !discount.discountId;
  const [now] = useState(() => toDateTimeInput(new Date()));

  const handleSubmit = (data) => {
    // Trừ hao 2 phút thao tác như bản cũ
    if (isNew && new Date(data.startTime) < new Date(Date.now() - 2 * 60 * 1000)) {
      throw new Error('Ngày bắt đầu không được nằm trong quá khứ!');
    }
    if (data.endTime <= data.startTime) throw new Error('Ngày kết thúc phải lớn hơn ngày bắt đầu!');
    return onSave({ ...data, name: data.name.trim(), discountId: discount.discountId, isActive: 'isActive' in data });
  };

  return (
    <FormModal title={isNew ? 'Tạo giảm giá mới' : 'Cập nhật giảm giá'} onSubmit={async (data) => handleSubmit(data)} onClose={onClose}>
      <Field label="Tên chương trình" name="name" defaultValue={discount.name} maxLength={100} required />
      <Field label="Phần trăm giảm (%)" name="discountPercent" type="number" min="0" max="100" defaultValue={discount.discountPercent} required />
      <div className="row">
        <Field className="col-md-6 mb-3" label="Ngày bắt đầu" name="startTime" type="datetime-local" min={isNew ? now : undefined} defaultValue={isNew ? now : discount.startTime.slice(0, 16)} required />
        <Field className="col-md-6 mb-3" label="Ngày kết thúc" name="endTime" type="datetime-local" min={isNew ? now : undefined} defaultValue={discount.endTime?.slice(0, 16)} required />
      </div>
      <Field label="Điều kiện áp dụng (khách sẽ thấy)" name="description" defaultValue={discount.description ?? ''} maxLength={255} placeholder="VD: Chỉ áp dụng từ 08:00 đến 11:00" />
      <Switch label="Kích hoạt chương trình" name="isActive" defaultChecked={discount.isActive ?? true} />
    </FormModal>
  );
}
