# Đề xuất nâng cấp & tinh chỉnh — ThanhVUcms.AutoCare

> Dựa trên khảo sát source thực tế và đối chiếu *Bảng điểm chi tiết* (xem `CHECKLIST-TIEN-DO.md`).
> Sắp theo **mức ưu tiên**. Mỗi mục: *Vì sao → Làm gì → Chạm vào file nào → Công sức*.

---

## 🔴 Ưu tiên 1 — Lấp khoảng trống điểm (bắt buộc trước khi nộp)

### 1.1. Hoàn thành Báo cáo `.docx` (tiêu chí 4–9, ~12đ)
Đây là khoảng trống điểm lớn nhất hiện tại — code đã xong nhưng **chưa có bài báo cáo**.

- **Làm gì:** viết báo cáo đủ **6 chương** theo `FIle Tài liệu/MỤC LỤC BÁO CÁO ĐỒ ÁN -asp-net.docx`, gồm: bìa + thông tin SV, mục lục, (1) Giới thiệu đề tài, (2) Cơ sở lý thuyết/công nghệ, (3) Phân tích & thiết kế (kèm **ERD 11 thực thể**), (4) Xây dựng chức năng (Admin + 13 màn hình React), (5) Web API + JSON mẫu + ảnh **Swagger/Postman**, (6) Kết luận & hướng phát triển.
- **Tận dụng sẵn:** danh mục API + JSON mẫu đã có trong `README.md` mục 7; ERD dựng nhanh từ `CMS.Data/Entities/`; ảnh Swagger chụp tại `/swagger`.
- **Công sức:** 1–2 buổi. *Mình có thể tạo bộ khung báo cáo .docx + ERD nếu bạn muốn.*

### 1.2. HeroBanner lấy dữ liệu động (tiêu chí 26)
- **Vì sao:** rubric yêu cầu nội dung banner "lấy từ Post/Product/Category… hay bảng Advertisement"; hiện `HeroBanner.js` đang **hardcode mảng slides**.
- **Làm gì (chọn 1):**
  - *Nhanh:* trỏ slide vào sản phẩm Hot/bài viết mới — gọi `productService.getHot()` rồi map thành slide.
  - *Bài bản:* thêm thực thể **`Advertisement`** (Id, Title, ImageUrl, LinkUrl, SortOrder, IsActive) + API `GET /api/advertisements` + CRUD trong Admin.
- **Chạm vào:** `components/HeroBanner.js`; (bản bài bản) `CMS.Data/Entities/Advertisement.cs`, migration, `Api/AdvertisementsController.cs`.
- **Công sức:** 1–3 giờ.

### 1.3. Rà soát demo "không lỗi" (tiêu chí 25, 32)
- **Làm gì:** bấm thử mọi link trang chủ; mở F12 Console kiểm tra không còn lỗi đỏ API/CORS; xác nhận ảnh `/uploads/...` hiển thị (đã thêm `app.UseStaticFiles()`).
- **Công sức:** 30 phút (checklist demo).

---

## 🟠 Ưu tiên 2 — Nghiệp vụ giúp dự án "thật" hơn (điểm cộng khi bảo vệ)

### 2.1. Quy trình trạng thái đơn hàng có kiểm soát
- **Vì sao:** `Order.Status` đang là số (0/1/2) đổi tự do; nên có luồng nghiệp vụ rõ.
- **Làm gì:** chuẩn hóa trạng thái *Chờ duyệt → Đã xác nhận → Đang giao → Hoàn tất / Đã hủy*; chặn nhảy bậc; **khi hủy đơn thì hoàn lại tồn kho**; gửi email khi đổi trạng thái.
- **Chạm vào:** `OrderController` (Admin), `Api/OrdersController`, `EmailService`.

### 2.2. Tận dụng dữ liệu tương thích xe ↔ phụ tùng (đang rất mạnh)
- **Vì sao:** đã có 42 dòng xe + 348 liên kết nhưng FrontEnd mới khai thác cơ bản.
- **Làm gì:** ở trang **ProductDetail** thêm khối "Lắp vừa các dòng xe nào" (gọi `/api/vehicles/by-product/{id}`); ở **VehicleLookup** cho lọc theo hãng + năm; gợi ý "phụ tùng thường thay cùng".
- **Chạm vào:** `pages/ProductDetail`, `pages/VehicleLookup`, `Api/VehiclesController` (đã có `by-product`, `brands`).

### 2.3. Hóa đơn & lịch sử đơn hàng cho khách
- **Làm gì:** trang "Đơn hàng của tôi" (khách đăng nhập xem lại đơn + trạng thái); nút **xuất hóa đơn PDF**.
- **Chạm vào:** `Api/OrdersController` (GET theo customer), trang React mới `pages/MyOrders`.

### 2.4. Đánh giá & bình luận sản phẩm
- **Làm gì:** thực thể `Review` (ProductId, CustomerId, Rating 1–5, Comment, CreatedDate); hiển thị sao trung bình ở ProductCard/Detail.
- **Vì sao:** tăng tính thương mại điện tử thật, dễ ghi điểm sáng tạo.

### 2.5. Cảnh báo & quản lý tồn kho trong Admin
- **Làm gì:** Dashboard lọc nhanh "sản phẩm sắp hết" (StockQuantity < ngưỡng); badge cảnh báo; cho nhập thêm kho.
- **Chạm vào:** `DashboardController`, `ProductController`.

---

## 🟡 Ưu tiên 3 — Tinh chỉnh kỹ thuật & trải nghiệm

- **Phân trang + sắp xếp cho Web API sản phẩm** (`pageIndex`, `pageSize`, `sort`) thay vì trả toàn bộ — đỡ nặng khi dữ liệu nhiều (giờ đã 47 SP).
- **Chuẩn hóa response API**: bọc `{ data, message, success }` thống nhất; trả mã lỗi rõ ràng.
- **Validation phía server cho mọi API POST** (DataAnnotations + `ModelState`), không chỉ dựa vào React.
- **Chống XSS nội dung CKEditor**: sanitize HTML khi lưu (HtmlSanitizer) vì đang render `dangerouslySetInnerHTML`.
- **Lazy-load ảnh + nén ảnh upload** (resize trong `FileUploadService`) để trang nhẹ hơn.
- **Tách `appsettings.Development.json`** cho chuỗi kết nối/email, không commit thông tin nhạy cảm; đọc SMTP từ cấu hình/secret.
- **Thêm trang 404 / ErrorBoundary** ở React cho link sai.
- **Seed/script gọn**: 2 file SQL seed đã idempotent — thêm hướng dẫn chạy vào README (đã làm) và 1 script reset DB.

---

## 🟢 Ưu tiên 4 — Mở rộng nếu còn thời gian

- Lọc sản phẩm theo **ngành hàng + khoảng giá + từ khóa** đồng thời, có URL query (chia sẻ được link lọc).
- **Wishlist / So sánh sản phẩm**.
- **Mã giảm giá / khuyến mãi** gắn với đơn hàng (liên kết danh mục blog "Tin tức & Khuyến mãi" đã có).
- **Đăng nhập admin 2 lớp** hoặc nhật ký thao tác (audit log).
- **Dark mode** đã có ở Admin → đồng bộ sang FrontEnd.
- Triển khai thử lên **Azure/IIS** + ảnh minh chứng cho báo cáo chương 6.

---

## Gợi ý lộ trình thực hiện

| Thứ tự | Việc | Lý do |
|---|---|---|
| 1 | Báo cáo .docx (1.1) | Khoảng trống điểm lớn nhất, không cần code |
| 2 | HeroBanner động (1.2) + rà demo (1.3) | Đóng nốt tiêu chí code còn 🟡 |
| 3 | Trạng thái đơn + hoàn kho (2.1), khai thác tra cứu xe (2.2) | Điểm cộng nghiệp vụ, tận dụng dữ liệu mẫu mới |
| 4 | Tinh chỉnh kỹ thuật (mục 🟡) | Tăng chất lượng, an toàn |
| 5 | Mở rộng (mục 🟢) | Nếu còn thời gian, gây ấn tượng khi demo |
