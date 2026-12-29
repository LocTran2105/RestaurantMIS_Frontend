# Foodie – Frontend

Giao diện ReactJS cho hệ thống quản lý nhà hàng Foodie: React 19, Vite, React Router, Bootstrap 5 (chỉ CSS), Chart.js, STOMP.

Cần chạy cùng [RestaurantMIS_Backend](https://github.com/LocTran2105/RestaurantMIS_Backend).

## Chạy

Cần có Node.js 20.19+ (hoặc 22.12+) và backend đang chạy ở cổng 8080.

```bash
cp .env.example .env            # PowerShell: Copy-Item .env.example .env
npm install
npm run dev
```

Mở http://localhost:5173

| Lệnh | Tác dụng |
|---|---|
| `npm run build` | Tạo bản production trong `dist/` |
| `npm run lint` | Kiểm tra code |

## Đường dẫn

| Đường dẫn | Dành cho |
|---|---|
| `/`, `/menu`, `/about` | Khách xem thực đơn, đặt bàn |
| `/auth/login` | Nhân viên đăng nhập, tự chuyển về `/admin`, `/waiter` hoặc `/chef` theo vai trò |
| `/table/login` | Khách tại bàn: nhập mã bàn và mã hóa đơn do phục vụ cung cấp |

## Cấu hình

`VITE_API_BASE_URL` trong `.env` là địa chỉ backend, mặc định `http://localhost:8080`.

Nếu chạy frontend ở địa chỉ khác, thêm địa chỉ đó vào `CORS_ALLOWED_ORIGINS` của backend. Khi triển khai, máy chủ web phải trả `index.html` cho mọi đường dẫn của React, và frontend phải cùng tên miền gốc với backend để cookie đăng nhập hoạt động.

## CI/CD và deploy

Push lên GitHub là tự lint và build; push lên `main` thì cập nhật luôn máy chủ. Khi deploy, Caddy (`Caddyfile`) phục vụ giao diện và chuyển tiếp API sang backend trên cùng tên miền; thêm nhánh API mới thì phải khai báo ở đó. Hướng dẫn: [deploy/README.md](https://github.com/LocTran2105/RestaurantMIS_Backend/blob/main/deploy/README.md) trong repo backend.

## Cấu trúc

```
src/
  services/     gọi API, mỗi nhóm một file
  contexts/     phiên đăng nhập, kết nối WebSocket
  hooks/        tải dữ liệu, phân trang, luồng thêm/sửa/xóa
  components/   thành phần dùng chung và theo khu vực (ai/: cửa sổ chat trợ lý)
  layouts/  pages/  routes/
  styles/       CSS lấy từ template cũ, giới hạn theo từng trang
```
