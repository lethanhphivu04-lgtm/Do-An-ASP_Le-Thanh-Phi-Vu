using System.ComponentModel.DataAnnotations;

namespace CMS.Data.Entities
{
    // Khách hàng mua phụ tùng / đặt lịch chăm sóc xe (đăng ký phía Frontend React)
    public class Customer
    {
        [Key]
        public int Id { get; set; }

        [Required]
        [StringLength(100)]
        public string FullName { get; set; } = string.Empty;

        [Required]
        [EmailAddress]
        public string Email { get; set; } = string.Empty;

        public string? Phone { get; set; }

        public string? Address { get; set; }

        // Mật khẩu được băm một chiều (BCrypt) trước khi lưu - KHÔNG lưu mật khẩu thô
        [Required]
        public string Password { get; set; } = string.Empty;

        public virtual ICollection<Order>? Orders { get; set; }
    }
}
