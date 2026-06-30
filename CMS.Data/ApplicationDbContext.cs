using CMS.Data.Entities;
using Microsoft.EntityFrameworkCore;

namespace CMS.Data
{
    // Ngữ cảnh CSDL trung tâm - ánh xạ 8 thực thể xuống SQL Server qua EF Core
    public class ApplicationDbContext : DbContext
    {
        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
            : base(options)
        {
        }

        // --- Phân hệ nội dung tin tức ---
        public DbSet<Category> Categories { get; set; }
        public DbSet<Post> Posts { get; set; }

        // --- Phân hệ bán hàng E-Commerce ---
        public DbSet<CategoryProduct> CategoryProducts { get; set; }
        public DbSet<Product> Products { get; set; }

        // --- Phân hệ khách hàng & đơn hàng ---
        public DbSet<Customer> Customers { get; set; }
        public DbSet<Order> Orders { get; set; }
        public DbSet<OrderDetail> OrderDetails { get; set; }

        // --- Phân hệ tài khoản quản trị ---
        public DbSet<User> Users { get; set; }

        // --- Phân hệ mở rộng AutoCare: đặt lịch gara & tra cứu xe ↔ phụ tùng ---
        public DbSet<Appointment> Appointments { get; set; }
        public DbSet<AppointmentSlot> AppointmentSlots { get; set; }
        public DbSet<Vehicle> Vehicles { get; set; }
        public DbSet<VehiclePart> VehicleParts { get; set; }
        public DbSet<CustomerVehicle> CustomerVehicles { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // Đảm bảo Email khách hàng là duy nhất ở tầng CSDL (hỗ trợ check trùng khi đăng ký)
            modelBuilder.Entity<Customer>()
                .HasIndex(c => c.Email)
                .IsUnique();

            // Tên đăng nhập quản trị cũng là duy nhất
            modelBuilder.Entity<User>()
                .HasIndex(u => u.Username)
                .IsUnique();

            // Tránh xóa lan: xóa dòng xe không kéo theo xóa sản phẩm và ngược lại
            modelBuilder.Entity<VehiclePart>()
                .HasOne(vp => vp.Vehicle)
                .WithMany(v => v.VehicleParts)
                .HasForeignKey(vp => vp.VehicleId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<VehiclePart>()
                .HasOne(vp => vp.Product)
                .WithMany()
                .HasForeignKey(vp => vp.ProductId)
                .OnDelete(DeleteBehavior.Restrict);

            // Không cho cùng một phụ tùng gắn trùng vào một dòng xe
            modelBuilder.Entity<VehiclePart>()
                .HasIndex(vp => new { vp.VehicleId, vp.ProductId })
                .IsUnique();

            // Xóa khách hàng không xóa lịch hẹn (giữ lại lịch sử) - chỉ gỡ liên kết
            modelBuilder.Entity<Appointment>()
                .HasOne(a => a.Customer)
                .WithMany()
                .HasForeignKey(a => a.CustomerId)
                .OnDelete(DeleteBehavior.SetNull);

            // Xóa khung giờ không xóa lịch hẹn đã đặt vào đó - chỉ gỡ liên kết
            modelBuilder.Entity<Appointment>()
                .HasOne(a => a.AppointmentSlot)
                .WithMany(s => s.Appointments)
                .HasForeignKey(a => a.AppointmentSlotId)
                .OnDelete(DeleteBehavior.SetNull);

            // Xóa khách hàng kéo theo xóa các xe đã lưu của khách đó
            modelBuilder.Entity<CustomerVehicle>()
                .HasOne(cv => cv.Customer)
                .WithMany()
                .HasForeignKey(cv => cv.CustomerId)
                .OnDelete(DeleteBehavior.Cascade);
        }
    }
}
