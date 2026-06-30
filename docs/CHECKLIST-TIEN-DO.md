# Checklist tiến độ đồ án — đối chiếu *Bảng điểm chi tiết* (50 tiêu chí / 100 điểm)

> Sinh viên: **Lê Thanh Phi Vũ** · Đề tài: **ThanhVUcms.AutoCare**
> Đối chiếu trực tiếp với `FIle Tài liệu/Bang-diem-chi-tiet-do-an-asp-T4.xlsx`.
> Cập nhật sau khi đã nạp dữ liệu mẫu (47 sản phẩm · 42 dòng xe · 348 liên kết · 56 bài viết).

**Quy ước:** ✅ Hoàn thành · 🟡 Có nhưng nên hoàn thiện thêm · ❌ Chưa làm · ⏳ Đánh giá khi bảo vệ.
Thang điểm ước tính ~2đ/tiêu chí (100đ ÷ 50). Cột "Bằng chứng" trỏ tới file thật trong source.

---

## Tổng quan nhanh

| Nhóm | Trạng thái |
|---|---|
| Phần CODE (cấu trúc, Admin, Web API, ReactJS, bảo mật) — tiêu chí 1–3, 10–47 | ✅ Gần như hoàn thiện |
| Phần BÁO CÁO `.docx` — tiêu chí 4–9 | ❌ **Chưa có file báo cáo trong repo** (việc cần ưu tiên) |
| Kỹ năng bảo vệ/teamwork — tiêu chí 48–50 | ⏳ Chấm ngày demo |

**Điểm mạnh:** toàn bộ tính năng kỹ thuật (Admin CRUD, Web API GET/POST, ReactJS đầy đủ trang, BCrypt, [Authorize], CKEditor upload ảnh, giỏ hàng, thanh toán, email đơn hàng, quên mật khẩu, lọc giá, tìm kiếm, chặn vượt kho) đều đã chạy. Còn vượt yêu cầu: **đặt lịch gara** + **tra cứu xe ↔ phụ tùng tương thích**.

**Cần làm để trọn điểm:** (1) viết file **Báo cáo .docx** đủ 6 chương (tiêu chí 4–9); (2) vài chỗ đánh bóng nhỏ (xem mục 🟡 và file `DE-XUAT-NANG-CAP.md`).

---

## A. Khởi tạo & quy trình (tiêu chí 1–3)

| # | Tiêu chí | TT | Bằng chứng |
|---|---|---|---|
| 1 | Solution 3 phân tầng (CMS.Data, CMS.Backend, cms.frontend) trên GitHub | ✅ | `ThanhVUcms.AutoCare.sln`, 3 thư mục dự án đầy đủ |
| 2 | Git ≥ 5 commit theo tiến độ các buổi | ✅ | 17 commit, gắn nhãn *Buổi 7 → Buổi 11* + nâng cấp |
| 3 | README hướng dẫn chạy Backend (F5) & Frontend (npm start); `.gitignore` loại `node_modules/ bin/ obj/` | ✅ | `README.md` (đã cập nhật đầy đủ), `.gitignore` (8.5 KB) |

## B. Báo cáo văn bản (tiêu chí 4–9) — ❌ HẠNG MỤC CẦN LÀM

| # | Tiêu chí | TT | Ghi chú |
|---|---|---|---|
| 4 | Báo cáo `.docx` đúng định dạng, có bìa, mục lục, thông tin SV | ❌ | Repo mới chỉ có *file hướng dẫn* (`MỤC LỤC BÁO CÁO…docx`, các PHÂN HỆ…), **chưa có bài báo cáo hoàn chỉnh** |
| 5 | Báo cáo đủ 6 chương theo hướng dẫn | ❌ | Dựa theo `MỤC LỤC BÁO CÁO ĐỒ ÁN -asp-net.docx` |
| 6 | Có sơ đồ thiết kế hệ thống / ERD | ❌ | Có thể dựng ERD từ 11 thực thể hiện có |
| 7 | Mô tả chi tiết các màn hình FrontEnd ReactJS | ❌ | Liệt kê 13 trang trong `cms.frontend/src/pages` |
| 8 | Liệt kê danh mục Web API + JSON mẫu | ❌ | Đã có sẵn trong `README.md` mục 7 → bê vào báo cáo |
| 9 | Ảnh minh chứng Swagger + Postman | ❌ | Swagger đã bật ở `/swagger`; chỉ cần chụp màn hình |

> 👉 Đề xuất chi tiết cách hoàn thành phần báo cáo nằm trong `DE-XUAT-NANG-CAP.md` (mục "Hoàn thành Báo cáo").

## C. Dữ liệu & Migration (tiêu chí 10–11)

| # | Tiêu chí | TT | Bằng chứng |
|---|---|---|---|
| 10 | Khai báo đủ 8 class thực thể | ✅ | `CMS.Data/Entities/` có **11** thực thể (vượt yêu cầu): Category, Post, User, CategoryProduct, Product, Customer, Order, OrderDetail, Appointment, Vehicle, VehiclePart |
| 11 | `ApplicationDbContext` + Migration sinh đủ bảng; `appsettings.json` chuỗi kết nối chuẩn | ✅ | `CMS.Data/Migrations/` (3 migration); `appsettings.json` → `AutoCare_DB` |

## D. Trang quản trị / Admin Panel (tiêu chí 12–19)

| # | Tiêu chí | TT | Bằng chứng |
|---|---|---|---|
| 12 | CRUD Category, Post, User | ✅ | `CategoryController`, `PostController`, `UserController` + Views |
| 13 | CRUD CategoryProduct, Product, Customer, Order→OrderDetail | ✅ | các Controller tương ứng + `Views/Order` (chi tiết đơn) |
| 14 | Phân trang ProductGrid, PostGrid | ✅ | `Helpers/PaginatedList.cs`; UI có nút trang (xem màn hình SP/Bài viết) |
| 15 | Tích hợp Rich Text Editor (CKEditor) | ✅ | `Views/Post/Create.cshtml`, `Edit.cshtml` |
| 16 | `[Authorize]` chặn người chưa đăng nhập vào Admin | ✅ | `[Authorize]` ở **tất cả** controller Admin |
| 17 | `[Authorize(Roles="Admin")]` cho UserController | ✅ | `UserController.cs:11` |
| 18 | `_LayoutAdmin` có Sidebar + hiển thị FullName & Role | ✅ | Header admin hiện "Quản trị viên AutoCare / Quản trị viên" |
| 19 | Login không crash khi sai thông tin; Logout xóa Cookie/Session | ✅ | `AccountController.cs` (Login/Logout), `Views/Account/Login.cshtml` |

## E. Web API & cấu hình lai (tiêu chí 20–23)

| # | Tiêu chí | TT | Bằng chứng |
|---|---|---|---|
| 20 | Web API GET cho Frontend | ✅ | 8 controller trong `Controllers/Api/` (products, posts, categories…) |
| 21 | Web API POST cho Frontend | ✅ | `OrdersController` (đặt hàng), `CustomersController` (register/login/forgot/reset) |
| 22 | CORS `AllowReactApp` đúng cổng | ✅ | `Program.cs:28-33` policy `AllowReactApp` → origin `localhost:3000` |
| 23 | `Program.cs` middleware lai (MapControllers + MVC route) | ✅ | `Program.cs:88-96` (`MapControllers` + `MapControllerRoute`) |

## F. Trang chủ & điều hướng FrontEnd (tiêu chí 24–27)

| # | Tiêu chí | TT | Bằng chứng |
|---|---|---|---|
| 24 | Trang chủ 5–6 component (Header, HeroBanner, CategoryMenu, ProductGrid…) | ✅ | `pages/Home/index.js` lắp Header + HeroBanner + CategoryMenu + 2 ProductSection + Footer |
| 25 | Tất cả link trang chủ hoạt động đúng | ✅ | Định tuyến `react-router-dom` trong `App.js` (cần demo xác nhận) |
| 26 | HeroBanner có hiệu ứng slide, nội dung lấy từ dữ liệu | 🟡 | `components/HeroBanner.js` có auto-slide nhưng **slides đang hardcode** → nên lấy từ API (xem đề xuất) |
| 27 | Chi tiết sản phẩm đủ mô tả; chi tiết bài viết đủ nội dung + ảnh | ✅ | `pages/ProductDetail`, `pages/BlogDetail` |

## G. Giỏ hàng & Thanh toán (tiêu chí 28–32)

| # | Tiêu chí | TT | Bằng chứng |
|---|---|---|---|
| 28 | Cart tăng/giảm số lượng + tính tổng tiền | ✅ | `pages/Cart/index.js`, `context/CartContext.js` |
| 29 | Checkout bắt buộc FullName, Phone, Address | ✅ | `pages/Checkout/index.js` (validate form) |
| 30 | Đặt hàng POST → tạo Order + trừ tồn kho | ✅ | `Api/OrdersController.cs:66-69` (transaction, `StockQuantity -=`) |
| 31 | Gửi email thông tin đơn hàng cho khách | ✅ | `Services/EmailService.cs` + `OrdersController` `BuildOrderEmail` |
| 32 | Console F12 không lỗi đỏ API/CORS | ✅ | Commit *Buổi 11: Console sạch lỗi* (cần demo xác nhận) |

## H. Bảo mật & tài khoản (tiêu chí 33–34)

| # | Tiêu chí | TT | Bằng chứng |
|---|---|---|---|
| 33 | Customer/User băm mật khẩu (BCrypt/SHA256+Salt) | ✅ | BCrypt ở `AccountController`, `CustomersController`, `UserController`, `DbInitializer` |
| 34 | CustomerRegister check trùng Email + băm trước khi lưu | ✅ | `Api/CustomersController.cs` (register) |

## I. CKEditor & các khối trang chủ nâng cao (tiêu chí 35–38)

| # | Tiêu chí | TT | Bằng chứng |
|---|---|---|---|
| 35 | CKEditor upload + chèn ảnh vào nội dung (Content = HTML) | ✅ | `FileUploadService` + CKEditor trong Views/Post; bài viết lưu HTML |
| 36 | Khối "Sản phẩm mới" gọi API render 3 thẻ | ✅ | `Home` → `productService.getNew` → `/api/products/new` |
| 37 | Khối "Sản phẩm Hot/Bán chạy" 3 sản phẩm | ✅ | `Home` → `productService.getHot` → `/api/products/hot` |
| 38 | CategoryMenu dạng khối tròn/vuông có ảnh ngành hàng | ✅ | `components/CategoryMenu.js` |

## J. Shop, tìm kiếm, giỏ hàng nâng cao (tiêu chí 39–43)

| # | Tiêu chí | TT | Bằng chứng |
|---|---|---|---|
| 39 | Shop có thanh trượt giá / Min–Max gọi API lọc ngầm | ✅ | `pages/Shop/index.js` + API `minPrice/maxPrice` |
| 40 | Header có ô tìm kiếm → gọi API search → điều hướng kết quả | ✅ | `components/QuickSearch.js` + API `keyword` |
| 41 | Badge số đỏ trên giỏ hàng cập nhật realtime | ✅ | `components/Header.js` + `CartContext` |
| 42 | Chặn mua vượt `StockQuantity` + cảnh báo | ✅ | `pages/ProductDetail/index.js:27` "Số lượng sản phẩm trong kho không đủ!" |
| 43 | Lọc/tìm rỗng → ảnh minh họa + "Không tìm thấy…" | ✅ | `pages/Shop/index.js:99` |

## K. Render HTML, cấu hình môi trường, quên mật khẩu (tiêu chí 44–46)

| # | Tiêu chí | TT | Bằng chứng |
|---|---|---|---|
| 44 | `dangerouslySetInnerHTML` hiển thị bài viết HTML | ✅ | `pages/BlogDetail/index.js` |
| 45 | Không hardcode domain; dùng `.env` (REACT_APP_API_URL, IMAGE_BASE_URL) | ✅ | `cms.frontend/.env` |
| 46 | Forgot Password cho khách hàng | ✅ | API `forgot-password`/`reset-password` + `pages/ForgotPassword`, `pages/ResetPassword`; migration `AddCustomerResetToken` |

## L. Kỹ năng & thái độ (tiêu chí 47–50)

| # | Tiêu chí | TT | Ghi chú |
|---|---|---|---|
| 47 | Kỷ luật tiến độ & đồng bộ mã nguồn (Git) | ✅ | Lịch sử commit theo từng buổi rõ ràng |
| 48 | Tinh thần làm việc nhóm & phân rã công việc | ⏳ | Chấm khi bảo vệ |
| 49 | Kỹ năng giao tiếp & thuyết trình demo | ⏳ | Chấm khi bảo vệ |
| 50 | Tư duy giải quyết vấn đề & tự học | ⏳ | Chấm khi bảo vệ |

---

## Kết luận

- **Phần lập trình:** đã đáp ứng (✅) toàn bộ tiêu chí code 1–3, 10–47. Đây là phần chiếm tỷ trọng điểm lớn nhất.
- **Việc ưu tiên số 1:** hoàn thành **Báo cáo .docx** (tiêu chí 4–9) — hiện là khoảng trống điểm rõ ràng nhất.
- **Đánh bóng nhanh để chắc điểm:** HeroBanner lấy dữ liệu động (TC 26); rà lại link trang chủ và Console khi demo (TC 25, 32).
- **Điểm cộng khi bảo vệ:** nhấn mạnh 2 tính năng vượt đề bài — **đặt lịch gara** và **tra cứu xe ↔ phụ tùng tương thích** (dữ liệu mẫu đã phong phú: 42 dòng xe, 348 liên kết).
