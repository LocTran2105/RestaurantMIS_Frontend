import { useEffect, useState } from 'react';
import FormModal, { Field, Switch } from '../../components/admin/FormModal.jsx';
import { AddButton, FilterSelect, ListTable, PageHeader, RefreshButton, RowActions, SearchBox } from '../../components/admin/ListTools.jsx';
import { StatusBadge } from '../../components/common/Status.jsx';
import { useTopic } from '../../contexts/StompContext.jsx';
import { useAsyncData } from '../../hooks/useAsyncData.js';
import { useCrudPage } from '../../hooks/useCrudPage.js';
import { usePagedList } from '../../hooks/usePagedList.js';
import { dishApi } from '../../services/adminService.js';
import { getCategories } from '../../services/publicService.js';
import { formatMoney, handleImageError, imageSrc } from '../../utils/format.js';
import { REQUIRED_TEXT } from '../../utils/validation.js';

const NO_FILTERS = { keyword: '', categoryId: '' };
const COLUMNS = [['Món ăn', 'ps-4'], ['Loại'], ['Giá bán'], ['Trạng thái'], ['Thao tác', 'text-end pe-4']];
const SPICE_LEVELS = ['Không cay', 'Cay nhẹ', 'Cay vừa', 'Rất cay']; // vị trí = menu_items.spice_level
const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // spring.servlet.multipart.max-file-size

export default function DishesPage() {
  const list = usePagedList(dishApi.list, NO_FILTERS);
  const page = useCrudPage(dishApi, list);
  const { data: categories } = useAsyncData(getCategories);
  useTopic('/topic/menu', list.reload);

  return (
    <>
      <PageHeader title="Quản lý thực đơn" text="Danh sách các món ăn đang kinh doanh tại nhà hàng">
        <RefreshButton onClick={list.reset} />
        <FilterSelect list={list} name="categoryId" allLabel="Tất cả danh mục" options={(categories ?? []).map((c) => [c.categoryId, c.name])} width={180} />
        <SearchBox list={list} placeholder="Tìm món ăn" />
        <AddButton onClick={page.openCreate}>Thêm món</AddButton>
      </PageHeader>

      <ListTable
        list={list}
        columns={COLUMNS}
        emptyText="Không tìm thấy món ăn nào. Vui lòng thử lại với từ khóa hoặc loại món khác."
        renderRow={(dish) => (
          <tr key={dish.itemId}>
            <td className="ps-4">
              <div className="d-flex align-items-center">
                <img src={imageSrc(dish.imageUrl)} onError={handleImageError} alt="" className="rounded-3 me-3 border" width="45" height="45" style={{ objectFit: 'cover' }} />
                <span className="fw-bold text-dark">{dish.name}</span>
              </div>
            </td>
            <td><span className="badge bg-light text-dark border px-3">{dish.category.name}</span></td>
            <td className="fw-bold text-primary">{formatMoney(dish.price)}</td>
            <td><StatusBadge status={dish.isAvailable ? ['Đang bán', 'success'] : ['Hết hàng', 'danger']} /></td>
            <td className="text-end pe-4 text-nowrap">
              <RowActions
                onEdit={() => page.openEdit(dish.itemId)}
                onDelete={() => page.askDelete(dish.itemId, `Món "${dish.name}" sẽ bị gỡ khỏi thực đơn.`, 'Không thể xóa món ăn này vì đã có dữ liệu hóa đơn liên quan!')}
              />
            </td>
          </tr>
        )}
      />

      {page.editing && categories && <DishForm dish={page.editing} categories={categories} onSave={page.save} onClose={page.closeForm} />}
      {page.dialogs}
    </>
  );
}

function DishForm({ dish, categories, onSave, onClose }) {
  const [preview, setPreview] = useState(null);
  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview]);

  const handleSubmit = async (data) => {
    const imageFile = data.imageFile.size > 0 ? data.imageFile : null;
    if (imageFile && !imageFile.type.startsWith('image/')) throw new Error('Vui lòng chọn một file ảnh!');
    if (imageFile && imageFile.size > MAX_IMAGE_BYTES) throw new Error('Ảnh không được lớn hơn 5MB!');
    await onSave({
      itemId: dish.itemId,
      name: data.name.trim(),
      categoryId: data.categoryId,
      price: data.price,
      description: data.description,
      ingredients: data.ingredients.trim(),
      allergens: data.allergens.trim(),
      spiceLevel: data.spiceLevel,
      isVegetarian: data.isVegetarian,
      servingSize: data.servingSize,
      isAvailable: 'isAvailable' in data,
      imageFile,
    });
  };

  const image = preview ?? (dish.imageUrl && imageSrc(dish.imageUrl));
  return (
    <FormModal title={dish.itemId ? 'Cập nhật món ăn' : 'Thêm món ăn mới'} submitText="Lưu dữ liệu" onSubmit={handleSubmit} onClose={onClose}>
      <Field label="Tên món ăn" name="name" defaultValue={dish.name} maxLength={150} {...REQUIRED_TEXT} />
      <div className="row">
        <Field className="col-md-6 mb-3" label="Loại món" name="categoryId" as="select" defaultValue={dish.category?.categoryId} required>
          {categories.map((c) => <option key={c.categoryId} value={c.categoryId}>{c.name}</option>)}
        </Field>
        <Field className="col-md-6 mb-3" label="Giá bán (VNĐ)" name="price" type="number" min="1" max="99999999" defaultValue={dish.price} required />
      </div>
      <Field
        label="Ảnh món ăn (tối đa 5MB)"
        name="imageFile"
        type="file"
        accept="image/*"
        onChange={(event) => setPreview(event.target.files[0] ? URL.createObjectURL(event.target.files[0]) : null)}
      />
      {image && (
        <div className="mb-3 text-center">
          <img src={image} onError={handleImageError} alt="Xem trước" className="rounded-3 border" style={{ width: 100, height: 100, objectFit: 'cover' }} />
        </div>
      )}
      <Field label="Mô tả món ăn" name="description" as="textarea" rows="3" maxLength={2000} defaultValue={dish.description ?? ''} />
      <Field label="Thành phần chính" name="ingredients" defaultValue={dish.ingredients ?? ''} maxLength={500} placeholder="VD: Tôm, mực, trứng, cơm" />
      <Field label="Chất gây dị ứng (để trống nếu chưa rõ)" name="allergens" defaultValue={dish.allergens ?? ''} maxLength={255} placeholder="VD: Giáp xác, Trứng, Sữa" />
      <div className="row">
        <Field className="col-md-4 mb-3" label="Độ cay" name="spiceLevel" as="select" defaultValue={dish.spiceLevel ?? ''}>
          <option value="">Chưa rõ</option>
          {SPICE_LEVELS.map((label, level) => <option key={label} value={level}>{label}</option>)}
        </Field>
        <Field className="col-md-4 mb-3" label="Món chay" name="isVegetarian" as="select" defaultValue={String(dish.isVegetarian ?? '')}>
          <option value="">Chưa rõ</option>
          <option value="true">Có</option>
          <option value="false">Không</option>
        </Field>
        <Field className="col-md-4 mb-3" label="Số người/phần" name="servingSize" type="number" min="1" max="50" defaultValue={dish.servingSize ?? ''} />
      </div>
      <Switch label="Kích hoạt trạng thái bán hàng" name="isAvailable" defaultChecked={dish.isAvailable ?? true} />
    </FormModal>
  );
}
