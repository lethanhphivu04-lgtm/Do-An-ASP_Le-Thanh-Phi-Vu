# cms.frontend — Giao Diện Khách Hàng · ThanhVUcms.AutoCare

Module **ReactJS** của hệ thống **ThanhVUcms.AutoCare** — website bán lẻ phụ tùng & chăm sóc xe ô tô/xe máy.  
Đây là lớp giao diện (Presentation Layer) trong kiến trúc 3 tầng của đồ án, giao tiếp với Backend qua **REST API**.

> **Đồ án môn học ASP.NET Core**  
> Sinh viên: **Lê Thanh Phi Vũ** · Trường: *(tên trường)*  
> Năm học: 2025 – 2026

---

## Cách hoạt động

```
Người dùng (trình duyệt)
        │
        │  HTTP/JSON (Axios)
        ▼
cms.frontend  :3000          ← ReactJS SPA (module này)
        │
        │  REST API  →  http://localhost:5219/api
        ▼
CMS.Backend   :5219 / :7111  ← ASP.NET Core Web API
        │
        │  EF Core
        ▼
SQL Server  →  AutoCare_DB
```

- **Trạng thái toàn cục** quản lý bằng React Context API:
  - `AuthContext` — thông tin khách hàng đang đăng nhập (lưu `localStorage`).
  - `CartContext` — giỏ hàng theo phiên (lưu `localStorage`, số badge cập nhật realtime).
- **Định tuyến** dùng `react-router-dom` v7 (SPA, không reload trang khi chuyển route).
- **Gọi API** qua `src/api/axiosClient.js` — cấu hình base URL từ `.env` để không hardcode domain.
- **Ảnh sản phẩm/bài viết** phục vụ trực tiếp từ `CMS.Backend/wwwroot/uploads/` thông qua `REACT_APP_IMAGE_BASE_URL`.

---

## Công nghệ

| Thư viện | Phiên bản | Mục đích |
|---|---|---|
| React | 19 | UI library |
| react-router-dom | 7 | Client-side routing |
| axios | 1.x | HTTP client gọi Web API |
| Bootstrap | 5 | Layout & component CSS |
| @fortawesome/fontawesome-free | 6 | Icon bộ FA 6 (bundled local) |
| @react-oauth/google | 0.13 | Đăng nhập Google OAuth |
| Puppeteer | 25 | E2E test tự động (devDependency) |

---

## Cấu trúc thư mục

```
cms.frontend/
├── public/                  # index.html + favicon + assets tĩnh
├── src/
│   ├── api/
│   │   └── axiosClient.js   # Axios instance (baseURL từ .env)
│   ├── context/
│   │   ├── AuthContext.js   # Đăng nhập / đăng xuất khách hàng
│   │   └── CartContext.js   # Giỏ hàng realtime
│   ├── services/            # Hàm gọi API theo từng thực thể
│   │   ├── productService.js
│   │   ├── categoryService.js
│   │   ├── customerService.js
│   │   ├── orderService.js
│   │   ├── postService.js
│   │   ├── vehicleService.js
│   │   └── appointmentService.js
│   ├── components/          # Component dùng chung
│   │   ├── Header.js        # Navbar + giỏ hàng badge
│   │   ├── Footer.js
│   │   ├── HeroBanner.js    # Slideshow trang chủ
│   │   ├── CategoryMenu.js
│   │   ├── ProductCard.js
│   │   ├── PostCard.js
│   │   └── QuickSearch.js
│   ├── pages/               # Mỗi thư mục = một route
│   │   ├── Home/            # /
│   │   ├── Shop/            # /shop
│   │   ├── ProductDetail/   # /product/:id
│   │   ├── Blog/            # /blog
│   │   ├── BlogDetail/      # /blog/:id
│   │   ├── Cart/            # /cart
│   │   ├── Checkout/        # /checkout
│   │   ├── Login/           # /login
│   │   ├── Register/        # /register
│   │   ├── ForgotPassword/  # /forgot-password
│   │   ├── ResetPassword/   # /reset-password
│   │   ├── Orders/          # /orders
│   │   ├── Profile/         # /profile
│   │   ├── VehicleLookup/   # /lookup  — tra cứu phụ tùng theo dòng xe
│   │   └── Appointment/     # /appointment — đặt lịch bảo dưỡng gara
│   └── utils/
│       └── imageUrl.js      # Chuẩn hóa URL ảnh + fallback data-URI
├── scripts/
│   └── e2e-test.js          # Puppeteer test 13 route (chạy: node scripts/e2e-test.js)
├── .env                     # Biến môi trường (xem mục "Cấu hình")
└── package.json
```

---

## Cơ sở dữ liệu (qua API)

Frontend **không kết nối trực tiếp** vào SQL Server. Mọi truy xuất dữ liệu đều qua REST API của `CMS.Backend`.  
Các thực thể liên quan đến giao diện khách hàng:

| Thực thể | Endpoint API chính | Ghi chú |
|---|---|---|
| `CategoryProduct` | `GET /api/categoryproducts` | Ngành hàng hiển thị menu |
| `Product` | `GET /api/products`, `/api/products/{id}` | Lọc theo ngành, giá, từ khóa |
| `Category` | `GET /api/categories` | Danh mục blog |
| `Post` | `GET /api/posts`, `/api/posts/{id}` | Nội dung HTML từ CKEditor |
| `Customer` | `POST /api/customers/register` · `/login` | Mật khẩu băm BCrypt phía server |
| `Order` + `OrderDetail` | `POST /api/orders` | Trừ tồn kho trong transaction |
| `Vehicle` + `VehiclePart` | `GET /api/vehicles` | Tra cứu xe ↔ phụ tùng tương thích |
| `Appointment` | `POST /api/appointments` | Đặt lịch, không cần đăng nhập |

---

## Cài đặt & chạy

### Yêu cầu

- Node.js LTS (≥ 18)
- Backend (`CMS.Backend`) đang chạy ở `http://localhost:5219` hoặc `https://localhost:7111`

### Cài đặt

```bash
cd cms.frontend
npm install
```

### Cấu hình `.env`

```env
REACT_APP_API_URL=http://localhost:5219/api
REACT_APP_IMAGE_BASE_URL=http://localhost:5219
```

> Đổi port nếu backend chạy profile HTTPS: `https://localhost:7111`.  
> Backend đã mở **CORS** cho `http://localhost:3000` (policy `AllowReactApp`).

### Khởi động

```bash
npm start          # Development — http://localhost:3000
```

### Build production

```bash
npm run build      # Output vào thư mục build/
```

### Chạy E2E test

```bash
node scripts/e2e-test.js   # Cần backend đang chạy; kết quả: 13/13 route PASS
```

---

## Luồng sử dụng chính

```
Khách vào trang chủ
  → Xem sản phẩm (Shop / trang chủ)
  → Xem chi tiết sản phẩm → Thêm vào giỏ
  → Đăng ký / Đăng nhập
  → Thanh toán (Checkout) → Email xác nhận đơn tự động
  → Xem lịch sử đơn hàng (Orders)

Tính năng mở rộng:
  → Tra cứu phụ tùng tương thích theo dòng xe (/lookup)
  → Đặt lịch bảo dưỡng gara (/appointment) — không cần đăng nhập
  → Quên mật khẩu → nhận email link đặt lại
```

---

## Bản quyền & phạm vi

Dự án được xây dựng phục vụ mục đích **học thuật** (đồ án kết thúc môn ASP.NET Core).  
Không được sử dụng cho mục đích thương mại khi chưa có sự cho phép của tác giả.

```
© 2026 Lê Thanh Phi Vũ — ThanhVUcms.AutoCare
Email: lethanhphivu04@gmail.com
Đồ án môn học ASP.NET Core · Năm học 2025–2026
```

**Phạm vi module này (`cms.frontend`):**
- Giao diện người dùng cuối (khách hàng).
- Không bao gồm: trang quản trị Admin (→ `CMS.Backend/Views/`), REST API (→ `CMS.Backend/Controllers/Api/`), logic nghiệp vụ và CSDL (→ `CMS.Data/`).

---

## Liên kết liên quan

- README tổng (toàn solution): [../README.md](../README.md)
- Tài liệu API (Swagger): `https://localhost:7111/swagger` (khi backend đang chạy)
- ERD & tài liệu thiết kế: `../docs/`
