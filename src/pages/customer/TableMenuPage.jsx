import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import ChatWidget from '../../components/ai/ChatWidget.jsx';
import Modal from '../../components/common/Modal.jsx';
import { LoadError, Loading } from '../../components/common/Status.jsx';
import { useTopic } from '../../contexts/StompContext.jsx';
import { useAsyncData } from '../../hooks/useAsyncData.js';
import { useDialogs } from '../../hooks/useDialogs.jsx';
import { usePageTitle } from '../../hooks/usePageTitle.js';
import { useTableData } from '../../hooks/useTableData.js';
import { getCart, getTableSession, submitCart, updateCart, updateCartNote } from '../../services/customerService.js';
import { getCategories, getMenuItems } from '../../services/publicService.js';
import { formatMoney, handleImageError, imageSrc } from '../../utils/format.js';
import '../../styles/table-menu.css';

export default function TableMenuPage() {
  usePageTitle('Menu Gọi Món - Foodie');
  const navigate = useNavigate();
  const { data: cart, error: cartError, reload: reloadCart } = useTableData(getCart);
  const { data: order } = useAsyncData(getTableSession);
  const { data: categories } = useAsyncData(getCategories);
  const { data: items, error: itemsError, reload: reloadItems } = useAsyncData(getMenuItems);
  const { dialogs, notify, confirm } = useDialogs();
  const [categoryId, setCategoryId] = useState(null);
  const [cartOpen, setCartOpen] = useState(false);

  const reloadAll = () => {
    reloadItems();
    reloadCart();
  };
  useTopic('/topic/menu', reloadAll);

  const changeQuantity = async (itemId, change) => {
    try {
      await updateCart(itemId, change);
      reloadCart();
    } catch (error) {
      notify('danger', 'Không thể cập nhật giỏ hàng', error.message);
    }
  };

  const saveNote = (itemId, note) =>
    updateCartNote(itemId, note).catch((error) => notify('danger', 'Không lưu được ghi chú', error.message));

  const askSubmit = () =>
    confirm({
      title: 'Xác nhận',
      message: 'Gửi lệnh gọi các món này xuống bếp?',
      icon: 'fa-paper-plane text-warning',
      confirmText: 'Gửi',
      confirmClass: 'btn-warning text-dark',
      onConfirm: async () => {
        try {
          await submitCart();
          setCartOpen(false);
          reloadCart();
          notify('success', 'Thành công', 'Gọi món thành công! Bạn có thể theo dõi trạng thái món trong hóa đơn.', () => navigate('/table/bill'));
        } catch (error) {
          if (error.message === 'error_session') navigate('/table/login', { replace: true });
          else notify('danger', 'Thất bại', error.message === 'empty' ? 'Giỏ hàng đang trống!' : error.message);
          reloadCart();
        }
      },
    });

  const error = cartError ?? itemsError;
  if (error && !(cart && items)) return <LoadError error={error} onRetry={reloadAll} />;
  if (!cart || !items) return <Loading />;

  const visible = categoryId === null ? items : items.filter((item) => item.category.categoryId === categoryId);
  return (
    <div className="page-table-menu">
      <header className="top-header">
        <Link to="/table/menu" className="brand-sm" onClick={() => setCategoryId(null)}><i className="fas fa-utensils me-2" />Foodie</Link>
        {order && <div className="table-badge">{order.tableName} | HĐ: #{order.orderId}</div>}
      </header>

      <div className="category-scroll">
        {[{ categoryId: null, name: 'Tất cả' }, ...(categories ?? [])].map((category) => (
          <button type="button" key={category.categoryId ?? 'all'} className={`cat-pill border-0 ${category.categoryId === categoryId ? 'active' : ''}`} onClick={() => setCategoryId(category.categoryId)}>
            {category.name}
          </button>
        ))}
      </div>

      <div className="container-fluid px-3">
        <div className="row g-3">
          {visible.map((item) => (
            <div className="col-6 col-md-4 col-lg-3" key={item.itemId}>
              <div className={`dish-card ${item.isAvailable ? '' : 'opacity-75'}`}>
                {!item.isAvailable && (
                  <div className="sold-out-overlay"><span className="badge bg-secondary fs-6 px-3 py-2 rounded-pill shadow-sm border border-white">Tạm hết hàng</span></div>
                )}
                <img src={imageSrc(item.imageUrl)} onError={handleImageError} className="dish-img" alt={item.name} />
                <div className="dish-body">
                  <div className="dish-title">{item.name}</div>
                  <div className="d-flex justify-content-between align-items-end mt-2">
                    <div className="dish-price">{formatMoney(item.price)}</div>
                    <button type="button" className="btn-add" disabled={!item.isAvailable} aria-label={`Thêm ${item.name}`} onClick={() => changeQuantity(item.itemId, 1)}><i className="fas fa-plus" /></button>
                  </div>
                </div>
              </div>
            </div>
          ))}
          {visible.length === 0 && <p className="text-center text-muted py-5 w-100">Danh mục này chưa có món.</p>}
        </div>
      </div>

      <div className="bottom-cart">
        <button type="button" className="d-flex align-items-center flex-fill bg-transparent border-0 p-0 text-start" onClick={() => setCartOpen(true)}>
          <span className="cart-icon-wrapper"><i className="fas fa-shopping-basket" /><span className="cart-badge">{cart.count}</span></span>
          <span className="ms-3">
            <span className="small text-muted fw-bold d-block lh-1">Giỏ hàng</span>
            <span style={{ fontSize: '1.3rem', fontWeight: 800, color: '#1e293b' }}>{formatMoney(cart.total)}</span>
          </span>
        </button>
        <Link to="/table/bill" className="btn-orange-rounded px-3 py-2 shadow-sm">Xem HĐ <i className="fas fa-receipt ms-2" /></Link>
      </div>

      {order && <ChatWidget context="TABLE" chatKey={`order-${order.orderId}`} onCartChanged={reloadCart} bottom={100} />}

      {cartOpen && (
        <Modal dialogClassName="modal-dialog-centered modal-dialog-scrollable" contentStyle={{ borderRadius: 30 }} onClose={() => setCartOpen(false)}>
          <div className="modal-header border-0 pb-0 mt-3 mx-2">
            <h5 className="fw-bold mb-0 text-dark">Các món đang chọn</h5>
            <button type="button" className="btn-close shadow-none" aria-label="Đóng" onClick={() => setCartOpen(false)} />
          </div>
          <div className="modal-body p-4">
            {cart.items.length === 0 && <div className="text-center text-muted py-5"><i className="fas fa-shopping-cart fa-3x mb-3" style={{ color: '#cbd5e1' }} /><p>Giỏ hàng đang trống.</p></div>}
            {cart.items.map((item) => (
              <div className="mb-3 pb-3 border-bottom" key={item.itemId}>
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <div className="flex-fill pe-3">
                    <div className="fw-bold text-dark dish-title mb-0" style={{ fontSize: '1.15rem' }}>{item.name}</div>
                    <div className="small text-muted mt-1 fw-semibold">{formatMoney(item.price)}</div>
                  </div>
                  <div className="d-flex align-items-center gap-3">
                    <button type="button" className="qty-btn" aria-label={`Bớt ${item.name}`} onClick={() => changeQuantity(item.itemId, -1)}><i className="fas fa-minus" /></button>
                    <span className="fw-bold fs-5 text-dark">{item.quantity}</span>
                    <button type="button" className="qty-btn" aria-label={`Tăng ${item.name}`} onClick={() => changeQuantity(item.itemId, 1)}><i className="fas fa-plus" /></button>
                  </div>
                </div>
                <input type="text" className="form-control form-control-sm bg-light border-0 rounded-pill px-3 py-2 text-muted mt-2" defaultValue={item.note} maxLength={200} placeholder="Thêm ghi chú" aria-label={`Ghi chú cho ${item.name}`} onBlur={(event) => event.target.value !== item.note && saveNote(item.itemId, event.target.value).then(reloadCart)} />
              </div>
            ))}
          </div>
          <div className="modal-footer border-0 pt-0 flex-column align-items-stretch p-4 gap-2">
            {cart.items.length > 0 && <button type="button" className="btn-orange-rounded py-3 fs-6" onClick={askSubmit}><i className="fas fa-paper-plane me-2" />Gọi món</button>}
            <button type="button" className="btn btn-light rounded-pill py-2 fw-bold text-secondary mt-1" onClick={() => setCartOpen(false)}>Đóng</button>
          </div>
        </Modal>
      )}
      {dialogs}
    </div>
  );
}
