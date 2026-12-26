import { useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { LoadError, Loading } from '../../components/common/Status.jsx';
import Hero from '../../components/home/Hero.jsx';
import { useAsyncData } from '../../hooks/useAsyncData.js';
import { usePageTitle } from '../../hooks/usePageTitle.js';
import { getCategories, getMenuItems } from '../../services/publicService.js';
import { formatNumber, handleImageError, imageSrc } from '../../utils/format.js';

export default function MenuPage() {
  usePageTitle('Thực đơn - Foodie');
  const [searchParams, setSearchParams] = useSearchParams();
  const categoryId = searchParams.get('categoryId') ?? '';
  const keyword = searchParams.get('keyword') ?? '';

  const { data: categories } = useAsyncData(getCategories);
  const loadItems = useCallback(() => getMenuItems({ categoryId, keyword }), [categoryId, keyword]);
  const { data: items, error, loading, reload } = useAsyncData(loadItems);

  // Bộ lọc nằm trên URL như bản cũ nên có thể chia sẻ link và dùng nút Back
  const applyFilter = (changes) => {
    const next = { categoryId, keyword, ...changes };
    setSearchParams(Object.fromEntries(Object.entries(next).filter(([, value]) => value)), { preventScrollReset: true });
  };

  return (
    <>
      <Hero compact title="Thực đơn của chúng tôi" text="Khám phá hương vị tinh tế qua từng món ăn" />

      <section className="pt-5 pb-2 bg-white">
        <div className="container">
          <form
            className="row justify-content-center mb-4"
            onSubmit={(event) => {
              event.preventDefault();
              applyFilter({ keyword: new FormData(event.currentTarget).get('keyword').trim() });
            }}
          >
            <div className="col-md-8 col-lg-6">
              <div className="input-group shadow-sm rounded-pill overflow-hidden border">
                <input key={keyword} type="text" name="keyword" defaultValue={keyword} className="form-control border-0 px-4 py-3 shadow-none" placeholder="Bạn muốn ăn gì hôm nay?" aria-label="Tìm món ăn" />
                <button type="submit" className="btn px-4 text-white" style={{ background: '#e67e22' }} aria-label="Tìm kiếm">
                  <i className="fas fa-search" />
                </button>
              </div>
            </div>
          </form>

          <div className="d-flex flex-wrap justify-content-center gap-2 mb-4">
            {[{ categoryId: '', name: 'Tất cả' }, ...(categories ?? [])].map((category) => {
              const active = String(category.categoryId) === categoryId;
              return (
                <button
                  type="button"
                  key={category.categoryId}
                  className={`btn rounded-pill px-4 py-2 shadow-sm ${active ? 'text-white' : 'btn-light text-secondary border'}`}
                  style={{ fontWeight: 500, ...(active && { background: '#e67e22' }) }}
                  onClick={() => applyFilter({ categoryId: category.categoryId })}
                >
                  {category.name}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-4">
        <div className="container">
          {error && <LoadError error={error} onRetry={reload} />}
          {!items && !error && <Loading />}
          {!error && items?.length === 0 && (
            <div className="text-center py-5">
              <i className="fas fa-search fa-3x text-muted mb-3 opacity-50" />
              <h5 className="text-muted">Không tìm thấy món ăn nào phù hợp.</h5>
              <Link to="/menu" className="btn btn-outline-warning rounded-pill mt-3 px-4">Xóa bộ lọc</Link>
            </div>
          )}
          <div className={`row g-4 ${loading ? 'opacity-50' : ''}`}>
            {!error && items?.map((item) => (
              <div className="col-md-6 col-lg-4" key={item.itemId}>
                <div className="menu-item">
                  <img src={imageSrc(item.imageUrl)} onError={handleImageError} className="menu-img" alt={item.name} />
                  <div className="menu-info">
                    <div className="d-flex justify-content-between align-items-start">
                      <div>
                        <h5 className="menu-name">{item.name}</h5>
                        <span className="menu-category">{item.category.name}</span>
                      </div>
                      <span className="menu-price">₫{formatNumber(item.price)}</span>
                    </div>
                    <p className="small text-muted mt-2">{item.description ?? 'Món ăn đặc sắc của nhà hàng'}</p>
                    <span className={`badge px-3 py-1 rounded-pill ${item.isAvailable ? 'bg-success' : 'bg-secondary'}`}>
                      {item.isAvailable ? 'Còn hàng' : 'Tạm hết'}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
