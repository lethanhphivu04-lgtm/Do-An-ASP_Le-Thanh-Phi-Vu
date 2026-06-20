using System.ComponentModel.DataAnnotations;

namespace CMS.Backend.Models.Api
{
    // ===== Request DTO cho các endpoint POST của Web API (ReactJS gửi lên) =====

    // Đăng ký tài khoản khách hàng
    public class RegisterRequest
    {
        [Required] public string FullName { get; set; } = string.Empty;
        [Required, EmailAddress] public string Email { get; set; } = string.Empty;
        public string? Phone { get; set; }
        public string? Address { get; set; }
        [Required, MinLength(6)] public string Password { get; set; } = string.Empty;
    }

    // Đăng nhập khách hàng
    public class LoginRequest
    {
        [Required, EmailAddress] public string Email { get; set; } = string.Empty;
        [Required] public string Password { get; set; } = string.Empty;
    }

    // Một dòng sản phẩm trong giỏ khi đặt hàng
    public class CheckoutItem
    {
        public int ProductId { get; set; }
        public int Quantity { get; set; }
    }

    // Yêu cầu đặt hàng (checkout) gửi từ trang Cart/Checkout
    public class CheckoutRequest
    {
        public int CustomerId { get; set; }
        public string? Notes { get; set; }
        [Required, MinLength(1)] public List<CheckoutItem> Items { get; set; } = new();
    }

    // Quên mật khẩu: gửi email chứa link đặt lại
    public class ForgotPasswordRequest
    {
        [Required, EmailAddress] public string Email { get; set; } = string.Empty;
    }

    // Đặt lại mật khẩu bằng token nhận từ email
    public class ResetPasswordRequest
    {
        [Required, EmailAddress] public string Email { get; set; } = string.Empty;
        [Required] public string Token { get; set; } = string.Empty;
        [Required, MinLength(6)] public string NewPassword { get; set; } = string.Empty;
    }

    // Đặt lịch hẹn mang xe đến gara (gửi từ trang React "Đặt lịch")
    public class BookAppointmentRequest
    {
        public int? CustomerId { get; set; }
        [Required(ErrorMessage = "Vui lòng nhập họ tên")] public string FullName { get; set; } = string.Empty;
        [Required(ErrorMessage = "Vui lòng nhập số điện thoại")] public string Phone { get; set; } = string.Empty;
        [Required(ErrorMessage = "Vui lòng nhập thông tin xe")] public string VehicleInfo { get; set; } = string.Empty;
        [Required(ErrorMessage = "Vui lòng chọn loại dịch vụ")] public string ServiceType { get; set; } = string.Empty;
        [Required(ErrorMessage = "Vui lòng chọn ngày giờ hẹn")] public DateTime AppointmentDate { get; set; }
        public string? Notes { get; set; }
    }
}
