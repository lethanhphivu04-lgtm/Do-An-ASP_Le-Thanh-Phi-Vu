using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace CMS.Data.Entities
{
    // Lịch hẹn mang xe đến gara bảo dưỡng / thay thế phụ tùng (tính năng thực tế của AutoCare)
    public class Appointment
    {
        [Key]
        public int Id { get; set; }

        // Có thể gắn với khách đã đăng nhập (tùy chọn) - khách vãng lai vẫn đặt được
        public int? CustomerId { get; set; }

        [Required(ErrorMessage = "Họ tên không được để trống")]
        [StringLength(100)]
        public string FullName { get; set; } = string.Empty;

        [Required(ErrorMessage = "Số điện thoại không được để trống")]
        [StringLength(20)]
        public string Phone { get; set; } = string.Empty;

        // Thông tin xe khách mang đến, ví dụ "Honda Wave Alpha 2019"
        [Required(ErrorMessage = "Vui lòng nhập thông tin xe")]
        [StringLength(150)]
        public string VehicleInfo { get; set; } = string.Empty;

        // Loại dịch vụ: Thay nhớt, Thay lốp, Kiểm tra tổng quát, ...
        [Required(ErrorMessage = "Vui lòng chọn loại dịch vụ")]
        [StringLength(100)]
        public string ServiceType { get; set; } = string.Empty;

        // Thời điểm khách muốn mang xe đến
        [Required(ErrorMessage = "Vui lòng chọn ngày giờ hẹn")]
        public DateTime AppointmentDate { get; set; }

        public string? Notes { get; set; }

        // 0: Chờ xác nhận | 1: Đã xác nhận | 2: Đã hoàn tất | 3: Đã hủy
        public int Status { get; set; } = 0;

        public DateTime CreatedDate { get; set; } = DateTime.Now;

        // Khung giờ (do admin tạo) mà lịch hẹn này được đặt vào. Null với dữ liệu cũ / đặt tự do.
        public int? AppointmentSlotId { get; set; }

        [ForeignKey("CustomerId")]
        public virtual Customer? Customer { get; set; }

        [ForeignKey("AppointmentSlotId")]
        public virtual AppointmentSlot? AppointmentSlot { get; set; }
    }
}
