# ThanhVUcms.AutoCare — Hệ Thống Phân Phối Phụ Tùng & Chăm Sóc Xe

Đồ án môn học ASP.NET Core — Website bán lẻ **dầu nhớt, lốp xe, phụ tùng thay thế** tích hợp **CMS tin tức/cẩm nang chăm sóc xe**. Hệ thống gồm trang quản trị (Admin Panel) và Web API phục vụ giao diện khách hàng ReactJS.

> Sinh viên: **Lê Thanh Phi Vũ** · Đề tài: ThanhVUcms.AutoCare

---

## 1. Công nghệ sử dụng

| Thành phần | Công nghệ |
|---|---|
| Ngôn ngữ / nền tảng | C# / ASP.NET Core (.NET 9 — tương thích .NET 8 LTS) |
| ORM & CSDL | Entity Framework Core 9 + SQL Server |
| Trang quản trị | ASP.NET Core MVC (Razor) + Bootstrap 5 |
| Web API | ASP.NET Core Web API (RESTful, JSON) + Swagger/OpenAPI |
| Soạn thảo nội dung | CKEditor 5 (upload & chèn ảnh vào bài viết) |
| Mã hóa mật khẩu | BCrypt.Net-Next (băm một chiều) |
| Xác thực quản trị | Cookie Authentication + phân quyền theo Role |
| Giao diện khách hàng | ReactJS (Create React App) — *sẽ bổ sung từ Buổi 7* |

---

## 2. Kiến trúc Solution (3 phân tầng)

```
ThanhVUcms.AutoCare.sln
├── CMS.Data/            # Lớp Dữ liệu (Class Library)
│   ├── Entities/        # 8 thực thể
│   ├── ApplicationDbContext.cs
│   └── Migrations/      # EF Core migrations
├── CMS.Backend/         # Lớp Xử lý (ASP.NET Core MVC + Web API)
│   ├── Controllers/     # Admin MVC controllers
│   ├── Controllers/Api/ # Web API controllers (cho ReactJS)
│   ├── Views/           # Razor views (Admin Panel)
│   ├── Models/          # ViewModels + DTO
│   ├── Helpers/         # PaginatedList, FileUploadService
│   └── Data/            # DbInitializer (seed dữ liệu mẫu)
└── cms.frontend/        # Lớp Giao diện ReactJS (sẽ tạo ở Buổi 7)
```

---

## 3. Cơ sở dữ liệu — 8 thực thể

```
Category 1───∞ Post                  (Danh mục blog → Bài viết)
CategoryProduct 1───∞ Product         (Ngành hàng → Sản phẩm)
Customer 1───∞ Order 1───∞ OrderDetail ∞───1 Product
User                                  (Tài khoản quản trị: Admin / Editor)
```

| Thực thể | Trường chính |
|---|---|
| `Category` | Id, Name, Description |
| `Post` | Id, Title, Summary, Content (HTML từ CKEditor), ImageUrl, CreatedDate, CategoryId |
| `User` | Id, Username, PasswordHash (BCrypt), FullName, Role |
| `CategoryProduct` | Id, Name, Description, ImageUrl |
| `Product` | Id, Name, Description, Price, StockQuantity, ImageUrl, IsHot, CategoryProductId |
| `Customer` | Id, FullName, Email (unique), Phone, Address, Password (BCrypt) |
| `Order` | Id, OrderDate, CustomerId, Status (0 chờ/1 đang giao/2 hoàn tất), Notes |
| `OrderDetail` | Id, OrderId, ProductId, Quantity, UnitPrice (chốt giá lúc mua) |

---

## 4. Yêu cầu môi trường

- [.NET SDK 9](https://dotnet.microsoft.com/download) (hoặc 8)
- SQL Server (Express / Developer) + SSMS
- Node.js LTS (cho phần ReactJS — Buổi 7 trở đi)
- Visual Studio 2022 hoặc VS Code

---

## 5. Cài đặt & chạy Backend

### Bước 1 — Cấu hình chuỗi kết nối
Mở `CMS.Backend/appsettings.json` và sửa `Server` cho khớp máy của bạn:

```json
"ConnectionStrings": {
  "DefaultConnection": "Server=.\\TJ;Database=AutoCare_DB;Trusted_Connection=True;TrustServerCertificate=True;MultipleActiveResultSets=True"
}
```
> Đổi `.\\TJ` thành tên instance SQL Server của bạn (vd `.\\SQLEXPRESS` hoặc `(localdb)\\MSSQLLocalDB`).

### Bước 2 — Chạy ứng dụng
Database **tự động được tạo + nạp dữ liệu mẫu** khi khởi động lần đầu (`DbInitializer` chạy `Migrate()` rồi seed).

**Visual Studio:** đặt `CMS.Backend` làm Startup Project → nhấn **F5**.

**Dòng lệnh:**
```bash
dotnet run --project CMS.Backend --launch-profile https
```

| Địa chỉ | Mô tả |
|---|---|
| `https://localhost:7111/` | Trang quản trị (tự chuyển tới Login) |
| `https://localhost:7111/swagger` | Tài liệu & test Web API |

### Tài khoản đăng nhập demo

| Vai trò | Username | Mật khẩu | Quyền |
|---|---|---|---|
| Quản trị viên | `admin` | `Admin@123` | Toàn quyền (gồm quản lý tài khoản) |
| Biên tập viên | `editor` | `Editor@123` | Quản lý nội dung (không vào được mục Tài khoản) |

Khách hàng demo (đăng nhập phía React): `khachhang@autocare.vn` / `Khach@123`

---

## 6. Trang quản trị (Admin Panel)

Đăng nhập tại `/Account/Login`. Sidebar điều hướng các mục:

- **Tổng quan** — thống kê số sản phẩm/bài viết/khách hàng/đơn hàng + cảnh báo tồn kho thấp.
- **Danh mục blog** / **Bài viết** — CRUD; bài viết dùng **CKEditor** (upload ảnh vào nội dung) + phân trang.
- **Ngành hàng** / **Sản phẩm** — CRUD + upload ảnh; sản phẩm có phân trang + tìm kiếm + cờ "bán chạy" (IsHot).
- **Khách hàng** / **Đơn hàng** — xem danh sách, chi tiết, cập nhật trạng thái đơn.
- **Tài khoản quản trị** — *chỉ Admin* (`[Authorize(Roles="Admin")]`); tạo/sửa tài khoản, mật khẩu băm BCrypt.

Bảo mật: toàn bộ khu quản trị gắn `[Authorize]`; chưa đăng nhập sẽ bị chuyển về trang Login.

---

## 7. Danh mục Web API (cho ReactJS)

Base URL: `https://localhost:7111/api`. CORS đã mở cho `http://localhost:3000` (chính sách `AllowReactApp`).

### Đọc dữ liệu (GET)

| Method | Endpoint | Mô tả |
|---|---|---|
| GET | `/api/categories` | Danh mục bài viết (blog) |
| GET | `/api/posts?categoryId=` | Danh sách bài viết (lọc theo danh mục) |
| GET | `/api/posts/{id}` | Chi tiết bài viết (kèm Content HTML) |
| GET | `/api/categoryproducts` | Ngành hàng (kèm số sản phẩm) |
| GET | `/api/products?categoryProductId=&keyword=&minPrice=&maxPrice=` | Danh sách sản phẩm + lọc động |
| GET | `/api/products/{id}` | Chi tiết sản phẩm |
| GET | `/api/products/new` | 3 sản phẩm mới nhất |
| GET | `/api/products/hot` | 3 sản phẩm bán chạy (IsHot) |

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
| POST | `/api/orders` | Đặt hàng (chặn vượt tồn kho + trừ tồn kho trong transaction) |

**Ví dụ** `POST /api/orders`:
```json
// Request
{ "customerId": 1, "notes": "Giao giờ hành chính",
  "items": [ { "productId": 6, "quantity": 1 }, { "productId": 7, "quantity": 2 } ] }

// Response 200
{ "orderId": 2, "total": 315000.00, "message": "Đặt hàng thành công!" }
```

---

## 8. Giao diện khách hàng ReactJS

> 🚧 Sẽ được tạo từ **Buổi 7** trong thư mục `cms.frontend/`. Khi có, chạy bằng:
> ```bash
> cd cms.frontend
> npm install
> npm start        # mở http://localhost:3000
> ```
> Cấu hình API qua file `.env`: `REACT_APP_API_URL=https://localhost:7111/api`

---

## 9. Tiến độ theo buổi

| Buổi | Nội dung | Trạng thái |
|---|---|---|
| 1 | Khởi tạo Solution 3 lớp + 8 thực thể | ✅ |
| 2 | EF Core Migration + Seed dữ liệu mẫu AutoCare | ✅ |
| 3 | Truy vấn LINQ / xử lý dữ liệu | ✅ (tích hợp trong CRUD) |
| 4–5 | Admin Panel: CRUD + Login + phân quyền + CKEditor + phân trang | ✅ |
| 6 | Web API + CORS + Swagger (Program.cs lai) | ✅ |
| 7–9 | Frontend ReactJS (Home, Shop, ProductDetail, Blog, Cart, Checkout) | ⏳ |
| 10–11 | Forgot Password, email đơn hàng, debug, hoàn thiện | ⏳ |
| 12 | Báo cáo + demo | ⏳ |

---

## 10. Ghi chú

- Dữ liệu mẫu (sản phẩm, bài viết, tài khoản) tự nạp khi DB trống. Muốn **reset sạch**: xóa database `AutoCare_DB` rồi chạy lại ứng dụng.
- Ảnh tải lên được lưu vật lý trong `CMS.Backend/wwwroot/uploads/`.
- Thư mục `bin/`, `obj/`, `node_modules/` đã được loại khỏi Git qua `.gitignore`.
