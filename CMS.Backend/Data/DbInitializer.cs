using CMS.Data;
using CMS.Data.Entities;
using Microsoft.EntityFrameworkCore;

namespace CMS.Backend.Data
{
    // Nạp dữ liệu mẫu (Seed Data) cho hệ thống AutoCare khi CSDL còn trống.
    // Gọi một lần lúc ứng dụng khởi động (xem Program.cs).
    public static class DbInitializer
    {
        public static void Seed(ApplicationDbContext context)
        {
            // Đảm bảo DB đã được tạo / áp dụng migration mới nhất
            context.Database.Migrate();

            SeedUsers(context);
            SeedProductCatalog(context);
            SeedBlog(context);
            SeedDemoCustomer(context);
            SeedDemoOrder(context);
            SeedVehicles(context);
            SeedAppointmentSlots(context);
            SeedDemoAppointment(context);
            SeedCustomerVehicles(context);
        }

        // --- Tài khoản quản trị (mật khẩu băm BCrypt một chiều) ---
        private static void SeedUsers(ApplicationDbContext context)
        {
            if (context.Users.Any()) return;

            context.Users.AddRange(
                new User
                {
                    Username = "admin",
                    FullName = "Quản trị viên AutoCare",
                    Role = "Admin",
                    PasswordHash = BCrypt.Net.BCrypt.HashPassword("Admin@123")
                },
                new User
                {
                    Username = "editor",
                    FullName = "Biên tập viên nội dung",
                    Role = "Editor",
                    PasswordHash = BCrypt.Net.BCrypt.HashPassword("Editor@123")
                }
            );
            context.SaveChanges();
        }

        // --- Ngành hàng + sản phẩm phụ tùng ---
        private static void SeedProductCatalog(ApplicationDbContext context)
        {
            if (context.CategoryProducts.Any()) return;

            var dauNhot = new CategoryProduct { Name = "Dầu nhớt", Description = "Dầu nhớt động cơ, hộp số cho xe máy & ô tô", ImageUrl = "/uploads/categories/dau-nhot.jpg" };
            var lopXe = new CategoryProduct { Name = "Lốp xe", Description = "Lốp xe máy, ô tô các loại", ImageUrl = "/uploads/categories/lop-xe.jpg" };
            var acQuy = new CategoryProduct { Name = "Ắc quy", Description = "Ắc quy khô, ắc quy nước chính hãng", ImageUrl = "/uploads/categories/ac-quy.jpg" };
            var phuTungDongCo = new CategoryProduct { Name = "Phụ tùng động cơ", Description = "Lọc gió, lọc dầu, bugi, dây curoa", ImageUrl = "/uploads/categories/phu-tung-dong-co.jpg" };

            context.CategoryProducts.AddRange(dauNhot, lopXe, acQuy, phuTungDongCo);
            context.SaveChanges();

            context.Products.AddRange(
                new Product { Name = "Dầu nhớt Castrol Power1 4T 10W-40 (1L)", Description = "Nhớt tổng hợp cho xe số/côn tay, bảo vệ động cơ tối ưu.", Price = 145000, StockQuantity = 120, IsHot = true, CategoryProductId = dauNhot.Id, ImageUrl = "/uploads/products/castrol-power1.jpg" },
                new Product { Name = "Dầu nhớt Motul 5100 4T 10W-40 (1L)", Description = "Công nghệ Ester, giảm ma sát, vận hành êm.", Price = 175000, StockQuantity = 80, IsHot = true, CategoryProductId = dauNhot.Id, ImageUrl = "/uploads/products/motul-5100.jpg" },
                new Product { Name = "Lốp Michelin City Grip 2 (90/80-14)", Description = "Lốp không săm bám đường tốt, chống trượt khi trời mưa.", Price = 620000, StockQuantity = 35, IsHot = true, CategoryProductId = lopXe.Id, ImageUrl = "/uploads/products/michelin-citygrip2.jpg" },
                new Product { Name = "Lốp IRC NR58 (70/90-17)", Description = "Lốp xe số phổ thông, độ bền cao, giá hợp lý.", Price = 280000, StockQuantity = 50, CategoryProductId = lopXe.Id, ImageUrl = "/uploads/products/irc-nr58.jpg" },
                new Product { Name = "Ắc quy GS GTZ5S (12V-3.5Ah)", Description = "Ắc quy khô không cần bảo dưỡng cho xe số.", Price = 320000, StockQuantity = 40, CategoryProductId = acQuy.Id, ImageUrl = "/uploads/products/gs-gtz5s.jpg" },
                new Product { Name = "Bugi NGK Iridium", Description = "Đánh lửa mạnh, tiết kiệm nhiên liệu, tăng tuổi thọ.", Price = 165000, StockQuantity = 200, IsHot = true, CategoryProductId = phuTungDongCo.Id, ImageUrl = "/uploads/products/ngk-iridium.jpg" },
                new Product { Name = "Lọc gió động cơ (xe phổ thông)", Description = "Lọc bụi mịn, bảo vệ buồng đốt, thay định kỳ 10.000km.", Price = 75000, StockQuantity = 150, CategoryProductId = phuTungDongCo.Id, ImageUrl = "/uploads/products/loc-gio.jpg" }
            );
            context.SaveChanges();
        }

        // --- Danh mục blog + bài cẩm nang chăm sóc xe ---
        private static void SeedBlog(ApplicationDbContext context)
        {
            if (context.Categories.Any()) return;

            var camNang = new Category { Name = "Cẩm nang bảo dưỡng", Description = "Hướng dẫn tự kiểm tra & bảo dưỡng xe tại nhà" };
            var danhGia = new Category { Name = "Đánh giá phụ tùng", Description = "Review các dòng phụ tùng tối ưu chi phí" };
            var tietKiem = new Category { Name = "Mẹo tiết kiệm", Description = "Kinh nghiệm cho dân chạy xe dịch vụ" };

            context.Categories.AddRange(camNang, danhGia, tietKiem);
            context.SaveChanges();

            context.Posts.AddRange(
                new Post
                {
                    Title = "5 dấu hiệu cho thấy đã đến lúc thay nhớt xe máy",
                    Summary = "Nhận biết sớm để bảo vệ động cơ và tiết kiệm chi phí sửa chữa.",
                    Content = "<p>Dầu nhớt là <strong>máu</strong> của động cơ. Dưới đây là 5 dấu hiệu bạn nên thay nhớt ngay...</p><ul><li>Nhớt chuyển màu đen đặc</li><li>Động cơ kêu to hơn</li><li>Xe nóng máy nhanh</li></ul>",
                    CategoryId = camNang.Id,
                    ImageUrl = "/uploads/posts/thay-nhot.jpg"
                },
                new Post
                {
                    Title = "Cách nhận biết lốp xe đã mòn cần thay thế",
                    Summary = "Quan sát gai lốp và các chỉ số mòn để lái xe an toàn.",
                    Content = "<p>Lốp mòn làm giảm độ bám đường, đặc biệt nguy hiểm khi trời mưa. Hãy kiểm tra <em>chỉ báo mòn lốp (TWI)</em> định kỳ.</p>",
                    CategoryId = camNang.Id,
                    ImageUrl = "/uploads/posts/mon-lop.jpg"
                },
                new Post
                {
                    Title = "Nên chọn nhớt tổng hợp hay nhớt khoáng cho xe dịch vụ?",
                    Summary = "So sánh chi phí và hiệu quả cho người chạy xe nhiều.",
                    Content = "<p>Với dân chạy xe dịch vụ, bài toán <strong>chi phí trên mỗi km</strong> rất quan trọng. Nhớt tổng hợp đắt hơn nhưng kéo dài chu kỳ thay...</p>",
                    CategoryId = tietKiem.Id,
                    ImageUrl = "/uploads/posts/nhot-tong-hop.jpg"
                }
            );
            context.SaveChanges();
        }

        // --- Khách hàng demo (mật khẩu băm BCrypt) phục vụ test đặt hàng ---
        private static void SeedDemoCustomer(ApplicationDbContext context)
        {
            if (context.Customers.Any()) return;

            context.Customers.Add(new Customer
            {
                FullName = "Nguyễn Văn Khách",
                Email = "khachhang@autocare.vn",
                Phone = "0901234567",
                Address = "123 Lê Lợi, Quận 1, TP.HCM",
                Password = BCrypt.Net.BCrypt.HashPassword("Khach@123")
            });
            context.SaveChanges();
        }

        // --- Đơn hàng demo phục vụ chụp minh chứng mục Quản lý đơn hàng ---
        private static void SeedDemoOrder(ApplicationDbContext context)
        {
            if (context.Orders.Any()) return;

            var customer = context.Customers.FirstOrDefault();
            var products = context.Products.OrderBy(p => p.Id).Take(2).ToList();
            if (customer == null || products.Count < 2) return;

            var order = new Order
            {
                CustomerId = customer.Id,
                OrderDate = DateTime.Now.AddDays(-1),
                Status = 0, // Chờ duyệt
                Notes = "Giao hàng trong giờ hành chính.",
                OrderDetails = new List<OrderDetail>
                {
                    new OrderDetail { ProductId = products[0].Id, Quantity = 2, UnitPrice = products[0].Price },
                    new OrderDetail { ProductId = products[1].Id, Quantity = 1, UnitPrice = products[1].Price }
                }
            };
            context.Orders.Add(order);
            context.SaveChanges();
        }

        // --- Dòng xe + phụ tùng tương thích (tính năng tra cứu xe ↔ phụ tùng) ---
        private static void SeedVehicles(ApplicationDbContext context)
        {
            if (context.Vehicles.Any()) return;

            var wave = new Vehicle { Brand = "Honda", Model = "Wave Alpha 110", Year = 2019, Description = "Xe số phổ thông, bền bỉ, tiết kiệm xăng.", ImageUrl = "/uploads/vehicles/honda-wave-alpha.jpg" };
            var exciter = new Vehicle { Brand = "Yamaha", Model = "Exciter 150", Year = 2021, Description = "Xe côn tay thể thao, động cơ mạnh mẽ.", ImageUrl = "/uploads/vehicles/yamaha-exciter-150.jpg" };
            var airblade = new Vehicle { Brand = "Honda", Model = "Air Blade 125", Year = 2020, Description = "Xe tay ga đô thị, tiết kiệm nhiên liệu.", ImageUrl = "/uploads/vehicles/honda-airblade-125.jpg" };

            context.Vehicles.AddRange(wave, exciter, airblade);
            context.SaveChanges();

            // Lấy sản phẩm theo tên để gắn tương thích (seed sau SeedProductCatalog nên đã có dữ liệu)
            Product? P(string keyword) => context.Products.FirstOrDefault(p => p.Name.Contains(keyword));

            var castrol = P("Castrol");
            var motul = P("Motul");
            var ircTire = P("IRC");
            var michelin = P("Michelin");
            var bugi = P("Bugi");
            var locGio = P("Lọc gió");
            var acquy = P("Ắc quy");

            void Link(Vehicle v, Product? p, string? note)
            {
                if (p == null) return;
                context.VehicleParts.Add(new VehiclePart { VehicleId = v.Id, ProductId = p.Id, Note = note });
            }

            // Honda Wave Alpha
            Link(wave, castrol, "Thay định kỳ mỗi 1.500 - 2.000 km");
            Link(wave, bugi, "Bugi tiêu chuẩn cho xe số");
            Link(wave, ircTire, "Lốp sau phù hợp 70/90-17");
            Link(wave, acquy, "Ắc quy 12V cho xe số");

            // Yamaha Exciter 150
            Link(exciter, motul, "Nhớt tổng hợp cho xe côn tay");
            Link(exciter, bugi, "Bugi Iridium tăng hiệu suất");
            Link(exciter, michelin, "Lốp bám đường cho xe thể thao");

            // Honda Air Blade 125
            Link(airblade, motul, "Nhớt cho xe tay ga");
            Link(airblade, locGio, "Thay lọc gió định kỳ 10.000 km");
            Link(airblade, michelin, "Lốp không săm cho tay ga");

            context.SaveChanges();
        }

        // --- Lịch hẹn demo phục vụ chụp minh chứng mục Quản lý lịch hẹn ---
        private static void SeedDemoAppointment(ApplicationDbContext context)
        {
            if (context.Appointments.Any()) return;

            var customer = context.Customers.FirstOrDefault();

            context.Appointments.Add(new Appointment
            {
                CustomerId = customer?.Id,
                FullName = customer?.FullName ?? "Trần Văn An",
                Phone = customer?.Phone ?? "0907654321",
                VehicleInfo = "Honda Wave Alpha 2019",
                ServiceType = "Thay nhớt định kỳ",
                AppointmentDate = DateTime.Now.AddDays(1).Date.AddHours(9),
                Notes = "Kiểm tra thêm phanh trước.",
                Status = 0,
                CreatedDate = DateTime.Now
            });
            context.SaveChanges();
        }

        // --- Khung giờ nhận đặt lịch (7 ngày tới, 8h–17h mỗi giờ một khung, sức chứa 3) ---
        private static void SeedAppointmentSlots(ApplicationDbContext context)
        {
            if (context.AppointmentSlots.Any()) return;

            var slots = new List<AppointmentSlot>();
            for (int d = 1; d <= 7; d++)
            {
                var day = DateTime.Today.AddDays(d);
                for (int h = 8; h <= 17; h++)
                    slots.Add(new AppointmentSlot { StartTime = day.AddHours(h), Capacity = 3, IsActive = true });
            }
            context.AppointmentSlots.AddRange(slots);
            context.SaveChanges();
        }

        // --- Xe đã lưu mẫu cho khách demo ("Xe của tôi") ---
        private static void SeedCustomerVehicles(ApplicationDbContext context)
        {
            if (context.CustomerVehicles.Any()) return;

            var customer = context.Customers.FirstOrDefault();
            if (customer == null) return;

            context.CustomerVehicles.Add(new CustomerVehicle
            {
                CustomerId = customer.Id,
                VehicleType = "Xe máy",
                Name = "Honda Wave Alpha 2019",
                LicensePlate = "59X1-123.45"
            });
            context.SaveChanges();
        }
    }
}
