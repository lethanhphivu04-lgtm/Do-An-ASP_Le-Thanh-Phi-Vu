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
        // Mã OTP 6 chữ số gửi về email (xác thực email trước khi tạo tài khoản)
        [Required(ErrorMessage = "Vui lòng nhập mã OTP")] public string Otp { get; set; } = string.Empty;
        // Khách đã tích đồng ý Điều khoản & Chính sách bảo mật (bắt buộc true)
        public bool Agreed { get; set; }
    }

    // Gửi mã OTP về email để xác thực trước khi đăng ký
    public class SendOtpRequest
    {
        [Required, EmailAddress] public string Email { get; set; } = string.Empty;
        public string? FullName { get; set; }
    }

    // Khách hàng tự cập nhật thông tin cá nhân (họ tên, SĐT, địa chỉ)
    public class UpdateProfileRequest
    {
        [Required(ErrorMessage = "Vui lòng nhập họ tên")] public string FullName { get; set; } = string.Empty;
        public string? Phone { get; set; }
        public string? Address { get; set; }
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
        // 0: Thanh toán khi nhận hàng (COD) | 1: Chuyển khoản ngân hàng
        public int PaymentMethod { get; set; } = 0;
        [Required, MinLength(1)] public List<CheckoutItem> Items { get; set; } = new();
    }

    // Đăng nhập / đăng ký qua mạng xã hội (Google / Facebook)
    public class SocialLoginRequest
    {
        [Required] public string Provider { get; set; } = string.Empty;  // "google" | "facebook"
        [Required] public string SocialId { get; set; } = string.Empty;
        [Required, EmailAddress] public string Email { get; set; } = string.Empty;
        [Required] public string FullName { get; set; } = string.Empty;
        public string? AvatarUrl { get; set; }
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
        // Khung giờ do admin tạo mà khách chọn. Server lấy thời gian hẹn từ khung này.
        [Required(ErrorMessage = "Vui lòng chọn khung giờ hẹn")] public int AppointmentSlotId { get; set; }
        public string? Notes { get; set; }
    }

    // Thêm / sửa "Xe của tôi" (xe đã lưu của khách hàng)
    public class CustomerVehicleRequest
    {
        [Required] public int CustomerId { get; set; }
        [Required(ErrorMessage = "Vui lòng chọn loại xe")] public string VehicleType { get; set; } = string.Empty;
        [Required(ErrorMessage = "Vui lòng nhập tên xe")] public string Name { get; set; } = string.Empty;
        public string? LicensePlate { get; set; }
    }
}
