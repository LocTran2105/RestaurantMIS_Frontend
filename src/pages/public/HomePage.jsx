import { Link } from 'react-router-dom';
import { LoadError, Loading } from '../../components/common/Status.jsx';
import Hero from '../../components/home/Hero.jsx';
import { useAsyncData } from '../../hooks/useAsyncData.js';
import { usePageTitle } from '../../hooks/usePageTitle.js';
import { getMenuItems } from '../../services/publicService.js';
import { formatNumber, handleImageError, imageSrc } from '../../utils/format.js';

const FEATURES = [
  ['fa-check', 'Nguyên liệu tươi ngon', 'Chọn lọc từ những nguồn cung uy tín'],
  ['fa-kitchen-set', 'Đầu bếp chuyên nghiệp', 'Kinh nghiệm nhiều năm trong ngành'],
  ['fa-leaf', 'Không gian sang trọng', 'Thiết kế hiện đại, ấm cúng'],
];

export default function HomePage() {
  usePageTitle('Foodie - Nhà hàng ẩm thực');
  const { data: menuItems, error, reload } = useAsyncData(getMenuItems);

  return (
    <>
      <Hero title="Welcome Back to Foodie" text="Trải nghiệm ẩm thực tinh tế cùng không gian sang trọng và dịch vụ chuyên nghiệp">
        <Link to="/menu" className="btn-hero"><i className="fas fa-utensils me-2" />Khám phá thực đơn</Link>
      </Hero>

      <section className="py-5">
        <div className="container">
          <div className="text-center mb-5">
            <h2 className="section-title">Món ăn đặc sắc</h2>
            <p className="text-muted mt-3">Những món ăn được yêu thích nhất tại Foodie</p>
          </div>
          <div className="row g-4">
            {error && <LoadError error={error} onRetry={reload} />}
            {!menuItems && !error && <Loading />}
            {menuItems?.slice(0, 6).map((item) => (
              <div className="col-md-4 col-lg-4" key={item.itemId}>
                <div className="menu-item">
                  <img src={imageSrc(item.imageUrl)} onError={handleImageError} className="menu-img" alt={item.name} />
                  <div className="menu-info">
                    <h5 className="menu-name">{item.name}</h5>
                    <p className="menu-price">₫{formatNumber(item.price)}</p>
                    <span className="menu-category">{item.category.name}</span>
                  </div>
                </div>
              </div>
            ))}
            {menuItems?.length === 0 && (
              <div className="col-12 text-center py-5">
                <i className="fas fa-utensils fa-3x text-muted mb-3" />
                <p className="text-muted">Đang cập nhật thực đơn...</p>
              </div>
            )}
          </div>
          {menuItems?.length > 0 && (
            <div className="text-center mt-5">
              <Link to="/menu" className="btn btn-outline-warning rounded-pill px-4 py-2">
                Xem tất cả món ăn <i className="fas fa-arrow-right ms-2" />
              </Link>
            </div>
          )}
        </div>
      </section>

      <section className="py-5 bg-white">
        <div className="container">
          <div className="row align-items-center">
            <div className="col-lg-6 mb-4 mb-lg-0">
              <img src="https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=600" className="img-fluid about-img" alt="Bàn ăn tại Foodie" />
            </div>
            <div className="col-lg-6">
              <h2 className="section-title text-start">Vì sao chọn Foodie?</h2>
              <p className="about-text mt-3">Chúng tôi tự hào mang đến trải nghiệm ẩm thực tuyệt vời nhất với những nguyên liệu tươi ngon và không gian ấm cúng.</p>
              <div className="mt-4">
                {FEATURES.map(([icon, title, text]) => (
                  <div className="feature-item" key={title}>
                    <div className="feature-icon"><i className={`fas ${icon}`} /></div>
                    <div>
                      <h6 className="fw-bold mb-1">{title}</h6>
                      <p className="small text-muted mb-0">{text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
