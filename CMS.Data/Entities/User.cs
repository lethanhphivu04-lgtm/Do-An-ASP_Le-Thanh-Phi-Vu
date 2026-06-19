using System.ComponentModel.DataAnnotations;

namespace CMS.Data.Entities
{
    // Tài khoản quản trị nội bộ (Admin / Editor) - đăng nhập trang Backend
    public class User
    {
        [Key]
        public int Id { get; set; }

        [Required]
        [StringLength(50)]
        public string Username { get; set; } = string.Empty;

        // Mật khẩu được băm một chiều (BCrypt) - KHÔNG bao giờ lưu mật khẩu thô
        [Required]
        public string PasswordHash { get; set; } = string.Empty;

        [StringLength(100)]
        public string? FullName { get; set; }

        // Vai trò: "Admin" (toàn quyền) hoặc "Editor" (chỉ quản lý nội dung)
        [Required]
        [StringLength(20)]
        public string Role { get; set; } = "Editor";
    }
}
