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
        // Nullable khi khách hàng đăng nhập qua mạng xã hội (không có mật khẩu riêng)
        public string? Password { get; set; }

        // Nhà cung cấp đăng nhập mạng xã hội: null=local | "google" | "facebook"
        public string? SocialProvider { get; set; }
        public string? SocialId { get; set; }

        // Token đặt lại mật khẩu (Quên mật khẩu) + thời hạn hiệu lực
        public string? ResetToken { get; set; }
        public DateTime? ResetTokenExpiry { get; set; }

        // Lưu vết đồng ý Điều khoản & Chính sách bảo mật: thời điểm + phiên bản đã đồng ý
        // (null = chưa ghi nhận, vd tài khoản tạo trước khi có tính năng này)
        public DateTime? ConsentAgreedAt { get; set; }
        public string? ConsentVersion { get; set; }

        public virtual ICollection<Order>? Orders { get; set; }
    }
}
