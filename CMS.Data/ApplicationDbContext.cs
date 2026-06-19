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
        }
    }
}
