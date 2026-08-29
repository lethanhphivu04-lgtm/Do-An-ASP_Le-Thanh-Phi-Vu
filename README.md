

# 🚗 THANHVU AUTOCARE CMS - Hệ Thống Quản Trị Nội Dung & Bán Hàng Dịch Vụ Chăm Sóc Xe Ô Tô / Xe Máy

![ASP.NET Core MVC](https://img.shields.io/badge/Architecture-ASP.NET%20Core%20MVC-512BD4?logo=dotnet&logoColor=white)
![Entity Framework Core](https://img.shields.io/badge/ORM-Entity%20Framework%20Core-blue)
![Database](https://img.shields.io/badge/Database-Microsoft%20SQL%20Server-CC292B?logo=microsoftsqlserver&logoColor=white)
![Security](https://img.shields.io/badge/Authentication-Cookie--Based%20Auth%20%2B%20BCrypt-brightgreen)
![Frontend](https://img.shields.io/badge/UI-Razor%20Views%20%2B%20Bootstrap%205-7952B3?logo=bootstrap&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-green.svg)

---

## 📌 1. Giới Thiệu Tổng Quan

**ThanhVU AutoCare CMS** là giải pháp phần mềm quản trị nội dung (**Content Management System - CMS**) kết hợp sàn thương mại điện tử chuyên biệt cho ngành **chăm sóc, bảo dưỡng và cung cấp phụ tùng ô tô - xe máy**. 

Hệ thống được phát triển nhằm tự động hóa quy trình quản lý bán lẻ dầu nhớt, phụ tùng thay thế định kỳ, quản lý đơn hàng dịch vụ và xây dựng chuyên trang cẩm nang hướng dẫn kỹ thuật xe:

* **Quản trị danh mục & sản phẩm chuyên nghiệp:** Quản lý hàng trăm mã phụ tùng, dầu nhờn (Motul, Castrol, Liqui Moly...), lốp xe, ắc quy kèm mã SKU, giá bán, giá khuyến mãi và quản lý tồn kho chính xác.
* **Xử lý đơn hàng & khách hàng:** Quản lý quy trình đặt hàng từ tiếp nhận, xử lý đóng gói, giao hàng cho đến khi hoàn tất thanh toán.
* **Chuyên trang cẩm nang kỹ thuật & tin tức xe:** Tích hợp bộ biên tập bài viết chia sẻ kinh nghiệm lái xe an toàn, dấu hiệu cần thay dầu nhớt và quy chuẩn bảo dưỡng định kỳ.
* **Bảng điều khiển kinh doanh (Dashboard Analytics):** Thống kê doanh số theo tuần/tháng, số lượng đơn hàng cần xử lý và danh sách sản phẩm bán chạy nhất.
* **Bảo mật & Phân quyền:** Xác thực đăng nhập hệ thống qua **Cookie Authentication**, mã hóa mật khẩu và phân tách quyền hạn chặt chẽ giữa Quản trị viên (`Admin`) và Biên tập viên (`Editor`).

---

## 🏗️ 2. Kiến Trúc Hệ Thống & Cấu Trúc Thư Mục

Dự án áp dụng mô hình phân tách 2 tầng dự án (**Multi-Project Solution**) giúp cô lập logic truy xuất dữ liệu (**Data Layer**) và tầng giao diện điều khiển (**Presentation & Business Layer**):

```text
Do-An-ASP_Le-Thanh-Phi-Vu/
│
├── 📂 CMS.Data/                               # TẦNG TRUY XUẤT DỮ LIỆU (CLASS LIBRARY)
│   ├── 📂 Entities/                           # Các thực thể CSDL (Entity Models)
│   │   ├── User.cs                            # Tài khoản quản trị viên / nhân viên
│   │   ├── Customer.cs                        # Thông tin khách hàng & lịch sử liên hệ
│   │   ├── Category.cs                        # Danh mục bài viết tin tức
│   │   ├── Post.cs                            # Bài viết cẩm nang chăm sóc xe
│   │   ├── CategoryProduct.cs                 # Danh mục phụ tùng / dầu nhớt
│   │   ├── Product.cs                         # Sản phẩm phụ tùng & phụ kiện
│   │   ├── Order.cs                           # Thông tin đơn đặt hàng
│   │   └── OrderDetail.cs                     # Chi tiết sản phẩm trong đơn
│   ├── 📂 Migrations/                         # Lịch sử phiên bản khởi tạo CSDL EF Core
│   ├── ApplicationDbContext.cs                # Ngữ cảnh Entity Framework Core kết nối SQL Server
│   └── CMS.Data.csproj
│
├── 📂 CMS.Backend/                            # TẦNG GIAO DIỆN & ĐIỀU KHIỂN (ASP.NET CORE MVC)
│   ├── 📂 Controllers/                        # Bộ điều hướng nghiệp vụ
│   │   ├── AccountController.cs               # Đăng nhập, đăng xuất, phân quyền Cookie
│   │   ├── DashboardController.cs             # Báo cáo doanh thu & biểu đồ thống kê
│   │   ├── ProductController.cs               # Quản lý kho phụ tùng & giá bán
│   │   ├── CategoryProductController.cs       # Quản lý nhóm danh mục phụ tùng
│   │   ├── OrderController.cs                 # Tiếp nhận, duyệt & in phiếu đơn hàng
│   │   ├── CustomerController.cs              # Quản lý hồ sơ khách hàng
│   │   ├── PostController.cs                  # Soạn thảo bài viết kỹ thuật & tin tức
│   │   ├── CategoryController.cs              # Quản lý danh mục bài viết
│   │   ├── UserController.cs                  # Quản lý tài khoản cán bộ nhân viên
│   │   └── HomeController.cs                  # Trang chủ & điều hướng người dùng
│   ├── 📂 Helpers/                            # FileUploadService (Upload hình ảnh sản phẩm)
│   ├── 📂 Models/                             # ViewModels & DTOs truyền nhận dữ liệu
│   ├── 📂 Views/                              # Giao diện Razor Views (.cshtml) + Admin Template
│   ├── 📂 wwwroot/                            # Static assets (CSS, JS, Bootstrap, Uploaded Images)
│   ├── 📂 Data/
│   │   └── DbInitializer.cs                   # Tự động khởi tạo dữ liệu mẫu và tài khoản ban đầu
│   ├── appsettings.json                       # Chuỗi kết nối Database SQL Server
│   ├── Program.cs                             # Cấu hình DI Container, Authentication & Routing
│   └── CMS.Backend.csproj
│
├── 📂 Ảnh/                                    # Ảnh chụp màn hình chức năng hệ thống
├── 📂 FIle Tài liệu/                          # Slide thuyết trình & báo cáo đồ án
├── ThanhVUcms.AutoCare.sln                    # Visual Studio Solution File
└── README.md                                  # Tài liệu hướng dẫn kỹ thuật
```

---

## 🗄️ 3. Thiết Kế Cơ Sở Dữ Liệu (Database Schema)

CSDL quan hệ **AutoCare_DB** được chuẩn hóa trên Microsoft SQL Server với 8 bảng quan hệ liên kết chặt chẽ:

```mermaid
erDiagram
    USERS {
        int Id PK
        string Username
        string PasswordHash
        string FullName
        string Role
        bool IsActive
    }
    CUSTOMERS ||--o{ ORDERS : "đặt mua"
    CUSTOMERS {
        int Id PK
        string FullName
        string PhoneNumber
        string Email
        string Address
    }
    CATEGORIES ||--o{ POSTS : "phân loại tin"
    CATEGORIES {
        int Id PK
        string Name
        string Slug
        string Description
    }
    POSTS {
        int Id PK
        string Title
        string Slug
        string Summary
        string Content
        string Thumbnail
        int CategoryId FK
    }
    CATEGORY_PRODUCTS ||--o{ PRODUCTS : "phân loại hàng"
    CATEGORY_PRODUCTS {
        int Id PK
        string Name
        string Slug
    }
    PRODUCTS ||--o{ ORDER_DETAILS : "chứa trong đơn"
    PRODUCTS {
        int Id PK
        string Name
        string Sku
        decimal Price
        decimal DiscountPrice
        int Stock
        string Thumbnail
        int CategoryProductId FK
    }
    ORDERS ||--o{ ORDER_DETAILS : "gồm nhiều chi tiết"
    ORDERS {
        int Id PK
        string OrderCode
        int CustomerId FK
        decimal TotalAmount
        string Status
        datetime OrderDate
    }
    ORDER_DETAILS {
        int Id PK
        int OrderId FK
        int ProductId FK
        int Quantity
        decimal UnitPrice
    }
```

### 📋 Bảng mô tả chi tiết các thực thể:

| Bảng CSDL | Khóa chính / Khóa ngoại | Chức năng & Các trường dữ liệu chính |
| :--- | :--- | :--- |
| **`Users`** | `Id` (PK) | Quản trị viên & nhân viên hệ thống (`Username`, `PasswordHash`, `FullName`, `Email`, `Role`, `IsActive`, `CreatedAt`). |
| **`Customers`** | `Id` (PK) | Khách hàng mua sắm & đặt dịch vụ bảo dưỡng (`FullName`, `PhoneNumber`, `Email`, `Address`, `CreatedAt`). |
| **`Categories`** | `Id` (PK) | Danh mục tin tức cẩm nang xe (`Name`, `Slug`, `Description`, `DisplayOrder`, `IsActive`). |
| **`Posts`** | `Id` (PK), `CategoryId` (FK) | Bài viết kỹ thuật bảo dưỡng, mẹo xe (`Title`, `Slug`, `Summary`, `Content`, `Thumbnail`, `ViewCount`, `IsPublished`). |
| **`CategoryProducts`**| `Id` (PK) | Nhóm ngành phụ tùng: Dầu nhớt, Lọc dầu, Lốp xe, Má phanh, Bình ắc quy (`Name`, `Slug`, `IsActive`). |
| **`Products`** | `Id` (PK), `CategoryProductId` (FK) | Mặt hàng phụ tùng (`Name`, `Sku`, `Price`, `DiscountPrice`, `Stock`, `Thumbnail`, `Description`, `IsFeatured`). |
| **`Orders`** | `Id` (PK), `CustomerId` (FK) | Đơn đặt hàng (`OrderCode`, `TotalAmount`, `Status` [Chờ xử lý, Đang giao, Hoàn tất, Hủy], `OrderDate`, `Note`). |
| **`OrderDetails`** | `Id` (PK), `OrderId` (FK), `ProductId` (FK) | Chi tiết số lượng & đơn giá mặt hàng trong đơn (`Quantity`, `UnitPrice`, `TotalPrice`). |

---

## 🌟 4. Các Tính Năng Nghiệp Vụ Cốt Lõi

### 🛒 4.1. Phân Hệ Quản Lý Bán Hàng & Phụ Tùng Xe (E-Commerce Management)
* **Quản lý kho hàng & SKU:** Theo dõi tồn kho thực tế, cảnh báo phụ tùng sắp hết hàng.
* **Định giá & Khuyến mãi:** Hỗ trợ cấu hình song song giá gốc và giá khuyến mãi (Discount Price).
* **Xử lý đơn hàng đa trạng thái:** Tiếp nhận đơn $\rightarrow$ Duyệt đơn $\rightarrow$ Đóng gói bàn giao vận chuyển $\rightarrow$ Xuất hóa đơn/phiếu giao hàng.
* **Upload ảnh sản phẩm:** Tích hợp `FileUploadService` tự động lưu trữ và tối ưu hóa hình ảnh phụ tùng.

### 📝 4.2. Phân Hệ Quản Trị Nội Dung (CMS & News)
* **Soạn thảo cẩm nang kỹ thuật:** Đăng bài hướng dẫn tự kiểm tra xe, lịch thay dầu nhớt xe số/xe ga, chọn lốp phù hợp theo mùa.
* **Quản lý chuyên mục tin tức:** Phân chia danh mục cấp 1, cấp 2 linh hoạt kèm tối ưu đường dẫn tĩnh (**SEO Slug**).

### 📊 4.3. Phân Hệ Thống Kê & Báo Cáo Doanh Thu (Dashboard)
* **Bảng điều khiển trực quan:** Tổng kết nhanh doanh thu trong ngày/tháng, tổng đơn hàng, tổng khách hàng mới.
* **Top sản phẩm bán chạy:** Liệt kê các phụ tùng, bình ắc quy, dầu nhớt có lượng tiêu thụ cao nhất.

### 🛡️ 4.4. Cơ Chế Xác Thực & Bảo Mật (Security)
* **Cookie-based Authentication:** Quản lý phiên làm việc của Quản trị viên và Nhân viên an toàn trong 8 giờ.
* **Mật khẩu mã hóa một chiều:** Bảo vệ dữ liệu đăng nhập của người dùng.
* **Phân quyền truy cập theo vai trò (`Admin` / `Editor`):** Kiểm soát nghiêm ngặt quyền hạn xóa/sửa dữ liệu nhạy cảm.

---

## 💻 5. Hướng Dẫn Cài Đặt & Khởi Chạy Hệ Thống

### ⚙️ Yêu Cầu Môi Trường:
* **.NET SDK:** [.NET 8.0 SDK](https://dotnet.microsoft.com/download/dotnet/8.0) hoặc [.NET 9.0 SDK](https://dotnet.microsoft.com/download/dotnet/9.0)
* **Database:** Microsoft SQL Server 2019/2022 hoặc SQL Server Express (SSMS)
* **IDE Khuyên dùng:** Visual Studio 2022 (với Workload *ASP.NET and web development*) hoặc VS Code / JetBrains Rider

---

### 🚀 Các Bước Khởi Chạy:

1. **Clone mã nguồn dự án về máy:**
   ```bash
   git clone https://github.com/lethanhphivu04-lgtm/Do-An-ASP_Le-Thanh-Phi-Vu.git
   cd Do-An-ASP_Le-Thanh-Phi-Vu
   ```

2. **Cấu hình chuỗi kết nối Database:**
   * Mở file `CMS.Backend/appsettings.json` và cập nhật thông số kết nối khớp với máy tính local của bạn:
   ```json
   {
     "ConnectionStrings": {
       "DefaultConnection": "Server=localhost;Database=AutoCare_DB;Trusted_Connection=True;TrustServerCertificate=True;MultipleActiveResultSets=True"
     },
     "Logging": {
       "LogLevel": {
         "Default": "Information",
         "Microsoft.AspNetCore": "Warning"
       }
     },
     "AllowedHosts": "*"
   }
   ```

3. **Cập nhật Cơ sở dữ liệu qua EF Core:**
   * Mở Terminal tại thư mục gốc dự án:
   ```bash
   cd CMS.Backend
   dotnet ef database update --project ../CMS.Data
   ```

4. **Khởi chạy ứng dụng Web:**
   ```bash
   dotnet run
   ```

5. **Truy cập ứng dụng trên trình duyệt:**
   * 🌐 **Trang Quản Trị CMS:** [http://localhost:5000](http://localhost:5000) hoặc [https://localhost:7001](https://localhost:7001)
   * 🔐 **Trang Đăng Nhập:** `http://localhost:5000/Account/Login`

---

## 🔑 6. Danh Sách Tài Khoản Đăng Nhập Mặc Định

Sau khi khởi chạy, hệ thống tự động nạp tài khoản mẫu thông qua `DbInitializer.cs`:

| Vai trò (Role) | Tên đăng nhập (Username) | Mật khẩu mặc định | Quyền hạn & Phạm vi truy cập |
| :--- | :--- | :--- | :--- |
| **👑 Quản trị viên (Admin)** | `admin` | `Admin@123` | Toàn quyền quản trị hệ thống, duyệt đơn hàng, quản lý kho, quản lý tài khoản nhân viên |
| **✍️ Biên tập viên (Editor)** | `editor` | `Editor@123` | Quản lý bài viết cẩm nang kỹ thuật, cập nhật danh mục tin tức và thông tin sản phẩm |

---

## 👨‍💻 7. Tác Giả & Bản Quyền

* **Tác giả:** Lê Thanh Phi Vũ
* **Chuyên ngành:** Kỹ thuật Phần mềm / Công nghệ Thông tin
* **Trường:** Trường Cao đẳng Công Thương Thành phố Hồ Chí Minh (HITC)
* **Giấy phép:** Phát hành theo giấy phép mã nguồn mở [MIT License](LICENSE).
