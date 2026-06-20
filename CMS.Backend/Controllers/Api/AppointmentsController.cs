using CMS.Backend.Models.Api;
using CMS.Backend.Services;
using CMS.Data;
using CMS.Data.Entities;
using Microsoft.AspNetCore.Mvc;

namespace CMS.Backend.Controllers.Api
{
    // Web API đặt lịch bảo dưỡng cho ReactJS (trang "Đặt lịch gara")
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

        // GET /api/appointments/services -> danh sách loại dịch vụ
        [HttpGet("services")]
        public IActionResult GetServices() => Ok(ServiceTypes);

        // POST /api/appointments -> tạo lịch hẹn mới
        [HttpPost]
        public async Task<IActionResult> Book([FromBody] BookAppointmentRequest req)
        {
            if (!ModelState.IsValid) return BadRequest(ModelState);

            // Không cho đặt lịch trong quá khứ
            if (req.AppointmentDate < DateTime.Now)
                return BadRequest(new { message = "Thời gian hẹn phải ở tương lai." });

            var appt = new Appointment
            {
                CustomerId = req.CustomerId,
                FullName = req.FullName.Trim(),
                Phone = req.Phone.Trim(),
                VehicleInfo = req.VehicleInfo.Trim(),
                ServiceType = req.ServiceType,
                AppointmentDate = req.AppointmentDate,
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
