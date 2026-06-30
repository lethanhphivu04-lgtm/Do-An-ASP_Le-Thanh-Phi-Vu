using CMS.Backend.Models.Api;
using CMS.Backend.Services;
using CMS.Data;
using CMS.Data.Entities;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CMS.Backend.Controllers.Api
{
    /// <summary>Web API đặt lịch bảo dưỡng cho ReactJS: loại dịch vụ, khung giờ, và tạo lịch hẹn.</summary>
    [Route("api/[controller]")]
    [ApiController]
    public class AppointmentsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly IEmailService _email;

        public AppointmentsController(ApplicationDbContext context, IEmailService email)
        {
            _context = context;
            _email = email;
        }

        // Danh sách loại dịch vụ để React đổ vào dropdown
        private static readonly string[] ServiceTypes =
        {
            "Thay nhớt định kỳ",
            "Thay lốp xe",
            "Thay ắc quy",
            "Kiểm tra & bảo dưỡng tổng quát",
            "Vệ sinh kim phun / buồng đốt",
            "Sửa chữa khác"
        };

        /// <summary>Danh sách loại dịch vụ bảo dưỡng.</summary>
        [HttpGet("services")]
        public IActionResult GetServices() => Ok(ServiceTypes);

        /// <summary>Các khung giờ còn mở &amp; còn chỗ để khách chọn ở bước "Ngày giờ".</summary>
        [HttpGet("slots")]
        public async Task<IActionResult> GetSlots()
        {
            var now = DateTime.Now;
            // Lọc "còn chỗ" NGAY trong Where (trên s.Appointments.Count) để EF Core dịch được sang SQL,
            // tránh lọc trên cột tính toán sau Select.
            var slots = await _context.AppointmentSlots
                .Where(s => s.IsActive && s.StartTime > now && s.Appointments!.Count < s.Capacity)
                .OrderBy(s => s.StartTime)
                .Select(s => new
                {
                    s.Id,
                    s.StartTime,
                    s.Capacity,
                    Booked = s.Appointments!.Count,
                    Remaining = s.Capacity - s.Appointments!.Count
                })
                .ToListAsync();

            return Ok(slots);
        }

        /// <summary>Tạo lịch hẹn mới theo khung giờ đã chọn (kiểm tra còn chỗ).</summary>
        [HttpPost]
        public async Task<IActionResult> Book([FromBody] BookAppointmentRequest req)
        {
            if (!ModelState.IsValid) return BadRequest(ModelState);

            // Khung giờ phải tồn tại, đang mở, ở tương lai và còn chỗ
            var slot = await _context.AppointmentSlots
                .Include(s => s.Appointments)
                .FirstOrDefaultAsync(s => s.Id == req.AppointmentSlotId);

            if (slot == null || !slot.IsActive)
                return BadRequest(new { message = "Khung giờ không còn khả dụng, vui lòng chọn khung khác." });
            if (slot.StartTime < DateTime.Now)
                return BadRequest(new { message = "Khung giờ đã qua, vui lòng chọn khung khác." });
            if ((slot.Appointments?.Count ?? 0) >= slot.Capacity)
                return BadRequest(new { message = "Khung giờ này đã đầy, vui lòng chọn khung khác." });

            var appt = new Appointment
            {
                CustomerId = req.CustomerId,
                FullName = req.FullName.Trim(),
                Phone = req.Phone.Trim(),
                VehicleInfo = req.VehicleInfo.Trim(),
                ServiceType = req.ServiceType,
                AppointmentSlotId = slot.Id,
                AppointmentDate = slot.StartTime,   // giờ hẹn lấy từ khung đã chọn
                Notes = req.Notes,
                Status = 0,
                CreatedDate = DateTime.Now
            };

            _context.Appointments.Add(appt);
            await _context.SaveChangesAsync();

            // Gửi email xác nhận lịch hẹn nếu khách có tài khoản (không để lỗi email làm hỏng đặt lịch)
            if (req.CustomerId.HasValue)
            {
                var customer = await _context.Customers.FindAsync(req.CustomerId.Value);
                if (customer != null)
                {
                    try
                    {
                        await _email.SendAsync(customer.Email, $"AutoCare - Xác nhận lịch hẹn #{appt.Id}",
                            $"<p>Xin chào <strong>{appt.FullName}</strong>,</p>" +
                            $"<p>AutoCare đã nhận lịch hẹn <strong>#{appt.Id}</strong> của bạn:</p>" +
                            $"<ul><li>Dịch vụ: {appt.ServiceType}</li><li>Xe: {appt.VehicleInfo}</li>" +
                            $"<li>Thời gian: {appt.AppointmentDate:dd/MM/yyyy HH:mm}</li></ul>" +
                            "<p>Chúng tôi sẽ liên hệ xác nhận sớm. Trân trọng,<br/>AutoCare.</p>");
                    }
                    catch { /* đã log trong EmailService */ }
                }
            }

            return Ok(new { appointmentId = appt.Id, message = "Đặt lịch thành công! Chúng tôi sẽ liên hệ xác nhận." });
        }
    }
}
