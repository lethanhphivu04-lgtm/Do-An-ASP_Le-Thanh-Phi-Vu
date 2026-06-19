using System.ComponentModel.DataAnnotations;

namespace CMS.Backend.Models
{
    // ViewModel cho form tài khoản quản trị - không lộ PasswordHash ra giao diện
    public class UserViewModel
    {
        public int Id { get; set; }

        [Required(ErrorMessage = "Vui lòng nhập tên đăng nhập")]
        [StringLength(50)]
        [Display(Name = "Tên đăng nhập")]
        public string Username { get; set; } = string.Empty;

        [StringLength(100)]
        [Display(Name = "Họ tên")]
        public string? FullName { get; set; }

        [Required(ErrorMessage = "Vui lòng chọn vai trò")]
        [Display(Name = "Vai trò")]
        public string Role { get; set; } = "Editor";

        // Khi Tạo mới: bắt buộc. Khi Sửa: để trống = giữ nguyên mật khẩu cũ.
        [DataType(DataType.Password)]
        [Display(Name = "Mật khẩu")]
        public string? Password { get; set; }
    }
}
