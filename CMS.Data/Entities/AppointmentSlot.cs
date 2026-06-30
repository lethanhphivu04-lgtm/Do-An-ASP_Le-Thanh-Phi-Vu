using System.ComponentModel.DataAnnotations;

namespace CMS.Data.Entities
{
    // Khung giờ nhận đặt lịch do quản trị viên tạo trên trang Admin.
    // Khách đặt lịch chỉ được chọn trong các khung còn mở & còn chỗ (không nhập giờ tự do).
    public class AppointmentSlot
    {
        [Key]
        public int Id { get; set; }

        // Thời điểm bắt đầu khung giờ (ngày + giờ), vd 28/06/2026 09:00
        [Required(ErrorMessage = "Vui lòng chọn ngày & giờ")]
        [Display(Name = "Ngày & giờ")]
        public DateTime StartTime { get; set; }

        // Số lịch tối đa nhận trong khung này (tránh quá tải gara)
        [Range(1, 100, ErrorMessage = "Sức chứa phải từ 1 đến 100")]
        [Display(Name = "Sức chứa")]
        public int Capacity { get; set; } = 1;

        // Cho phép tạm dừng nhận khung mà không cần xóa
        [Display(Name = "Đang mở nhận")]
        public bool IsActive { get; set; } = true;

        // Các lịch hẹn đã đặt vào khung này
        public virtual ICollection<Appointment>? Appointments { get; set; }
    }
}
