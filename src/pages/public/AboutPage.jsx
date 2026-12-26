import Hero from '../../components/home/Hero.jsx';
import { usePageTitle } from '../../hooks/usePageTitle.js';

const VALUES = [
  ['fa-heart', 'Đam mê', 'Yêu nghề và không ngừng sáng tạo'],
  ['fa-handshake', 'Tận tâm', 'Phục vụ khách hàng hết lòng'],
  ['fa-star', 'Chất lượng', 'Cam kết về hương vị và an toàn'],
];

export default function AboutPage() {
  usePageTitle('Về chúng tôi - Foodie');
  return (
    <>
      <Hero compact title="Về chúng tôi" text="Câu chuyện của Foodie - Nơi ẩm thực và tâm hồn gặp nhau" />

      <section className="py-5">
        <div className="container">
          <div className="row align-items-center">
            <div className="col-lg-6 mb-4 mb-lg-0">
              <img src="https://images.unsplash.com/photo-1552566626-52f8b828add9?w=600" className="img-fluid about-img" alt="Không gian nhà hàng" />
            </div>
            <div className="col-lg-6">
              <h2 className="section-title text-start">Câu chuyện của chúng tôi</h2>
              <p className="about-text mt-3">Foodie được thành lập với niềm đam mê ẩm thực và mong muốn mang đến những trải nghiệm tuyệt vời nhất cho thực khách. Từ những nguyên liệu tươi ngon nhất, qua bàn tay tài hoa của các đầu bếp, chúng tôi tạo nên những món ăn không chỉ ngon mà còn chứa đựng tâm huyết.</p>
              <p className="about-text">Với không gian ấm cúng, phong cách phục vụ chuyên nghiệp, Foodie tự hào là điểm đến lý tưởng cho những bữa ăn gia đình, gặp gỡ bạn bè hay tổ chức sự kiện đặc biệt.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-5 bg-white">
        <div className="container">
          <div className="text-center mb-5"><h2 className="section-title">Giá trị cốt lõi</h2></div>
          <div className="row g-4">
            {VALUES.map(([icon, title, text]) => (
              <div className="col-md-4 text-center" key={title}>
                <div className="feature-icon mx-auto mb-3" style={{ width: 70, height: 70 }}><i className={`fas ${icon} fa-2x`} /></div>
                <h5 className="fw-bold">{title}</h5>
                <p className="text-muted">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
