# ThanhVUcms.AutoCare — Hệ Thống Phân Phối Phụ Tùng & Chăm Sóc Xe

Đồ án môn học ASP.NET Core — Website bán lẻ **dầu nhớt, lốp xe, ắc quy, phụ tùng thay thế** tích hợp **CMS tin tức/cẩm nang chăm sóc xe**, **đặt lịch bảo dưỡng** và **tra cứu phụ tùng tương thích theo dòng xe**. Hệ thống gồm Trang quản trị (Admin Panel — ASP.NET Core MVC) và Web API phục vụ giao diện khách hàng **ReactJS**.

> Sinh viên: **Lê Thanh Phi Vũ** · Đề tài: ThanhVUcms.AutoCare

---

## 1. Công nghệ sử dụng

| Thành phần | Công nghệ |
|---|---|
| Ngôn ngữ / nền tảng | C# / ASP.NET Core (.NET 9 — tương thích .NET 8 LTS) |
| ORM & CSDL | Entity Framework Core 9 + SQL Server |
| Trang quản trị | ASP.NET Core MVC (Razor) + Tailwind/Bootstrap (hỗ trợ dark mode) |
| Web API | ASP.NET Core Web API (RESTful, JSON) + Swagger/OpenAPI |
| Soạn thảo nội dung | CKEditor (upload & chèn ảnh trực tiếp vào bài viết) |
| Mã hóa mật khẩu | BCrypt.Net-Next (băm một chiều) |
| Xác thực quản trị | Cookie Authentication + phân quyền theo Role |
| Gửi email | SMTP qua `EmailService` (xác nhận đơn hàng, đặt lại mật khẩu) |
| Giao diện khách hàng | **ReactJS (Create React App)** + react-router-dom + axios |

---

## 2. Kiến trúc Solution (3 phân tầng)

```
ThanhVUcms.AutoCare.sln
├── CMS.Data/                # Lớp Dữ liệu (Class Library)
│   ├── Entities/            # 11 thực thể
│   ├── ApplicationDbContext.cs
│   ├── Migrations/          # EF Core migrations
│   └── SeedData/            # Script SQL nạp dữ liệu mẫu (idempotent)
├── CMS.Backend/             # Lớp Xử lý (ASP.NET Core MVC + Web API)
│   ├── Controllers/         # Admin MVC controllers
│   ├── Controllers/Api/     # Web API controllers (cho ReactJS)
│   ├── Views/               # Razor views (Admin Panel)
│   ├── Models/              # ViewModels + DTO (Models/Api)
│   ├── Services/            # EmailService
│   ├── Helpers/             # PaginatedList, FileUploadService
│   ├── Data/                # DbInitializer (seed dữ liệu mẫu)
│   └── wwwroot/uploads/     # Ảnh upload (categories, products, vehicles, posts)
└── cms.frontend/            # Lớp Giao diện ReactJS
    └── src/{pages,components,services,context,api,utils}
```

---

## 3. Cơ sở dữ liệu — 11 thực thể

```
Category 1───∞ Post                         (Danh mục blog → Bài viết)
CategoryProduct 1───∞ Product               (Ngành hàng → Sản phẩm)
Customer 1───∞ Order 1───∞ OrderDetail ∞───1 Product
Vehicle ∞───∞ Product  (qua VehiclePart)    (Dòng xe ↔ phụ tùng tương thích)
Customer 1───∞ Appointment                  (Đặt lịch bảo dưỡng)
User                                        (Tài khoản quản trị: Admin / Editor)
```

| Thực thể | Trường chính |
|---|---|
| `Category` | Id, Name, Description |
| `Post` | Id, Title, Summary, Content (HTML CKEditor), ImageUrl, CreatedDate, CategoryId |
| `User` | Id, Username, PasswordHash (BCrypt), FullName, Role |
| `CategoryProduct` | Id, Name, Description, ImageUrl |
| `Product` | Id, Name, Description, Price, StockQuantity, ImageUrl, IsHot, CategoryProductId |
| `Customer` | Id, FullName, Email (unique), Phone, Address, Password (BCrypt), ResetToken, ResetTokenExpiry |
| `Order` | Id, OrderDate, CustomerId, Status, Notes |
| `OrderDetail` | Id, OrderId, ProductId, Quantity, UnitPrice (chốt giá lúc mua) |
| `Vehicle` | Id, Brand, Model, Year, Description, ImageUrl |
| `VehiclePart` | Id, VehicleId, ProductId, Note (bảng nối nhiều–nhiều xe ↔ phụ tùng) |
| `Appointment` | Id, CustomerId, FullName, Phone, VehicleInfo, ServiceType, AppointmentDate, Notes, Status |

> Sơ đồ ERD chi tiết: xem thư mục `docs/`.

---

## 4. Yêu cầu môi trường

- [.NET SDK 9](https://dotnet.microsoft.com/download) (hoặc 8 LTS)
- SQL Server (Express / Developer) + SSMS
- Node.js LTS (cho phần ReactJS)
- Visual Studio 2022 hoặc VS Code

---

## 5. Cài đặt & chạy **Backend** (ASP.NET Core)

### Bước 1 — Cấu hình chuỗi kết nối
Mở `CMS.Backend/appsettings.json`, sửa `Server` cho khớp máy bạn:

```json
"ConnectionStrings": {
  "DefaultConnection": "Server=.\\TJ;Database=AutoCare_DB;Trusted_Connection=True;TrustServerCertificate=True;MultipleActiveResultSets=True"
}
```
> Đổi `.\\TJ` thành instance SQL Server của bạn (vd `.\\SQLEXPRESS` hoặc `(localdb)\\MSSQLLocalDB`).

### Bước 2 — Chạy ứng dụng
DB **tự tạo + nạp dữ liệu mẫu** khi khởi động lần đầu (`DbInitializer` chạy `Migrate()` rồi seed).

**Visual Studio:** đặt `CMS.Backend` làm Startup Project → nhấn **F5**.

**Dòng lệnh:**
```bash
dotnet run --project CMS.Backend --launch-profile https
```

| Profile | Địa chỉ | Mô tả |
|---|---|---|
| `https` | `https://localhost:7111/` | Trang quản trị (tự chuyển tới Login) |
| `https` | `https://localhost:7111/swagger` | Tài liệu & test Web API (Swagger UI) |
| `http`  | `http://localhost:5219/` | Cổng HTTP (FrontEnd mặc định gọi qua cổng này) |

### Tài khoản đăng nhập demo

| Vai trò | Username | Mật khẩu | Quyền |
|---|---|---|---|
| Quản trị viên | `admin` | `Admin@123` | Toàn quyền (gồm quản lý tài khoản) |
| Biên tập viên | `editor` | `Editor@123` | Quản lý nội dung (không vào được mục Tài khoản) |

Khách hàng demo (đăng nhập phía React): `khachhang@autocare.vn` / `Khach@123`

### (Tùy chọn) Nạp thêm dữ liệu mẫu phong phú
Trong `CMS.Data/SeedData/` có 2 script SQL **idempotent** (chạy lại không trùng) — mở bằng SSMS, chọn DB `AutoCare_DB` rồi Execute:

- `AutoCare_DemoData.sql` — 4 ngành hàng, ~46 sản phẩm, 42 dòng xe (xe máy + ô tô), 343 liên kết xe↔phụ tùng.
- `AutoCare_BlogData.sql` — 7 danh mục blog, 8 bài viết/danh mục.

> Ảnh tương ứng nằm sẵn trong `CMS.Backend/wwwroot/uploads/`. Sau khi nạp, build lại Backend để ảnh được phục vụ.

---

## 6. Cài đặt & chạy **FrontEnd** (ReactJS)

```bash
cd cms.frontend
npm install
npm start            # mở http://localhost:3000
```

Cấu hình API qua file `cms.frontend/.env` (không hardcode domain trong code):
```env
REACT_APP_API_URL=http://localhost:5219/api
REACT_APP_IMAGE_BASE_URL=http://localhost:5219
```
> Đảm bảo cổng trong `.env` khớp profile Backend đang chạy (`http` → 5219, `https` → 7111). Backend đã mở **CORS** cho `http://localhost:3000` (policy `AllowReactApp`).

**Các trang đã hoàn thiện** (`cms.frontend/src/pages`): Home, Shop, ProductDetail, Blog, BlogDetail, Cart, Checkout, Login, Register, ForgotPassword, ResetPassword, Appointment (đặt lịch), VehicleLookup (tra cứu phụ tùng theo xe).

---

## 7. Trang quản trị (Admin Panel)

Đăng nhập tại `/Account/Login`. Sidebar điều hướng:

- **Tổng quan** — thống kê sản phẩm/bài viết/khách hàng/đơn hàng + cảnh báo tồn kho thấp (Chart.js).
- **Sản phẩm / Ngành hàng** — CRUD + upload ảnh + phân trang + tìm kiếm + cờ "bán chạy" (IsHot).
- **Đơn hàng / Khách hàng** — danh sách, chi tiết, cập nhật trạng thái đơn.
- **Lịch hẹn gara** — quản lý lịch đặt bảo dưỡng.
- **Dòng xe & phụ tùng** — quản lý dòng xe + gán phụ tùng tương thích (VehiclePart).
- **Bài viết / Danh mục blog** — CRUD; bài viết dùng **CKEditor** (upload ảnh vào nội dung) + phân trang.
- **Tài khoản quản trị** — *chỉ Admin* (`[Authorize(Roles="Admin")]`), mật khẩu băm BCrypt.

Bảo mật: toàn bộ khu quản trị gắn `[Authorize]`; chưa đăng nhập sẽ bị chuyển về Login.

---

## 8. Danh mục Web API (cho ReactJS)

Base URL: `http://localhost:5219/api` (hoặc `https://localhost:7111/api`).

### Đọc dữ liệu (GET)

| Method | Endpoint | Mô tả |
|---|---|---|
| GET | `/api/categories` | Danh mục bài viết (blog) |
| GET | `/api/posts?categoryId=` | Danh sách bài viết (lọc theo danh mục) |
| GET | `/api/posts/{id}` | Chi tiết bài viết (kèm Content HTML) |
| GET | `/api/categoryproducts` | Ngành hàng (kèm số sản phẩm) |
| GET | `/api/products?categoryProductId=&keyword=&minPrice=&maxPrice=` | Danh sách SP + lọc động |
| GET | `/api/products/{id}` | Chi tiết sản phẩm |
| GET | `/api/products/new` | 3 sản phẩm mới nhất |
| GET | `/api/products/hot` | 3 sản phẩm bán chạy (IsHot) |
| GET | `/api/vehicles` · `/api/vehicles/brands` | Danh sách dòng xe / hãng xe |
| GET | `/api/vehicles/by-product/{productId}` | Các dòng xe lắp vừa một phụ tùng |
| GET | `/api/appointments/services` | Danh sách dịch vụ đặt lịch |

**Ví dụ JSON** `GET /api/products/hot`:
```json
[
  {
    "id": 6, "name": "Bugi NGK Iridium", "description": "...",
    "price": 165000.00, "stockQuantity": 200, "imageUrl": "/uploads/products/ngk-iridium.jpg",
    "isHot": true, "categoryProductId": 4, "categoryProductName": "Phụ tùng động cơ"
  }
]
```

### Ghi dữ liệu (POST)

| Method | Endpoint | Mô tả |
|---|---|---|
| POST | `/api/customers/register` | Đăng ký KH (check trùng email + băm mật khẩu) |
| POST | `/api/customers/login` | Đăng nhập khách hàng |
| POST | `/api/customers/forgot-password` | Gửi email link đặt lại mật khẩu (sinh token) |
| POST | `/api/customers/reset-password` | Đặt lại mật khẩu bằng token |
| POST | `/api/orders` | Đặt hàng (chặn vượt tồn kho + trừ kho trong transaction + gửi email) |
| POST | `/api/appointments` | Đặt lịch bảo dưỡng |

**Ví dụ** `POST /api/orders`:
```json
// Request
{ "customerId": 1, "notes": "Giao giờ hành chính",
  "items": [ { "productId": 6, "quantity": 1 }, { "productId": 7, "quantity": 2 } ] }

// Response 200
{ "orderId": 2, "total": 315000.00, "message": "Đặt hàng thành công!" }
```

---

## 9. Tiến độ theo buổi

| Buổi | Nội dung | Trạng thái |
|---|---|---|
| 1 | Khởi tạo Solution 3 lớp + thực thể | ✅ |
| 2 | EF Core Migration + Seed dữ liệu mẫu | ✅ |
| 3 | Truy vấn LINQ / xử lý dữ liệu | ✅ |
| 4–5 | Admin Panel: CRUD + Login + phân quyền + CKEditor + phân trang | ✅ |
| 6 | Web API + CORS + Swagger (Program.cs lai) | ✅ |
| 7 | Khởi tạo ReactJS + Trang chủ | ✅ |
| 8 | Shop (lọc + tìm kiếm) + ProductDetail (chặn vượt kho) | ✅ |
| 9 | Blog/BlogDetail + Cart + Checkout + Login/Register | ✅ |
| 10 | Gửi email đơn hàng + Quên/Đặt lại mật khẩu | ✅ |
| 11 | Hoàn thiện & debug (Console sạch lỗi, dark mode) | ✅ |
| + | Mở rộng: Đặt lịch gara + Tra cứu xe ↔ phụ tùng | ✅ |
| 12 | Báo cáo + demo | ⏳ đang thực hiện |

> Đối chiếu chi tiết với bảng điểm: xem `docs/CHECKLIST-TIEN-DO.md`.
> Đề xuất nâng cấp tiếp theo: xem `docs/DE-XUAT-NANG-CAP.md`.

---

## 10. Ghi chú

- Dữ liệu mẫu tự nạp khi DB trống. Muốn **reset sạch**: xóa database `AutoCare_DB` rồi chạy lại ứng dụng.
- Ảnh upload lưu vật lý tại `CMS.Backend/wwwroot/uploads/`; được phục vụ qua `app.UseStaticFiles()`.
- Thư mục `bin/`, `obj/`, `node_modules/` đã được loại khỏi Git qua `.gitignore`.
- Cấu hình SMTP (gửi email) đặt trong `appsettings.json` — nên tách sang `appsettings.Development.json` và không commit thông tin nhạy cảm.
