using CMS.Backend.Models.Api;
using CMS.Backend.Services;
using CMS.Data;
using CMS.Data.Entities;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CMS.Backend.Controllers.Api
{
    // Web API tài khoản khách hàng cho ReactJS (đăng ký / đăng nhập / quên mật khẩu)
    [Route("api/[controller]")]
    [ApiController]
    public class CustomersController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly IEmailService _email;
        private readonly IConfiguration _config;
        public CustomersController(ApplicationDbContext context, IEmailService email, IConfiguration config)
        {
            _context = context;
            _email = email;
            _config = config;
        }

        // POST /api/customers/register
        [HttpPost("register")]
        public async Task<IActionResult> Register([FromBody] RegisterRequest req)
        {
            if (!ModelState.IsValid) return BadRequest(ModelState);

            // Kiểm tra trùng Email trước khi tạo
            var emailExists = await _context.Customers.AnyAsync(c => c.Email == req.Email);
            if (emailExists)
                return Conflict(new { message = "Email này đã được đăng ký." });

            var customer = new Customer
            {
                FullName = req.FullName,
                Email = req.Email,
                Phone = req.Phone,
                Address = req.Address,
                // Băm mật khẩu một chiều bằng BCrypt trước khi lưu
                Password = BCrypt.Net.BCrypt.HashPassword(req.Password)
            };
            _context.Customers.Add(customer);
            await _context.SaveChangesAsync();

            return Ok(new { customer.Id, customer.FullName, customer.Email, customer.Phone, customer.Address });
        }

        // POST /api/customers/login
        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginRequest req)
        {
            if (!ModelState.IsValid) return BadRequest(ModelState);

            var customer = await _context.Customers.FirstOrDefaultAsync(c => c.Email == req.Email);
            if (customer == null || !BCrypt.Net.BCrypt.Verify(req.Password, customer.Password))
                return Unauthorized(new { message = "Email hoặc mật khẩu không đúng." });

            return Ok(new { customer.Id, customer.FullName, customer.Email, customer.Phone, customer.Address });
        }

        // POST /api/customers/forgot-password -> sinh token + gửi email chứa link đặt lại
        [HttpPost("forgot-password")]
        public async Task<IActionResult> ForgotPassword([FromBody] ForgotPasswordRequest req)
        {
            if (!ModelState.IsValid) return BadRequest(ModelState);

            var customer = await _context.Customers.FirstOrDefaultAsync(c => c.Email == req.Email);
            // Không tiết lộ email có tồn tại hay không (chống dò email) - luôn trả về OK
            if (customer != null)
            {
                var token = Guid.NewGuid().ToString("N");
                customer.ResetToken = token;
                customer.ResetTokenExpiry = DateTime.Now.AddHours(1);
                await _context.SaveChangesAsync();

                var frontendUrl = _config["FrontendBaseUrl"] ?? "http://localhost:3000";
                var link = $"{frontendUrl}/reset-password?email={Uri.EscapeDataString(customer.Email)}&token={token}";
                var body = $"<p>Xin chào {customer.FullName},</p>" +
                           $"<p>Bạn vừa yêu cầu đặt lại mật khẩu tài khoản AutoCare. Nhấn vào liên kết dưới đây (hiệu lực 1 giờ):</p>" +
                           $"<p><a href='{link}'>{link}</a></p>" +
                           $"<p>Nếu không phải bạn yêu cầu, hãy bỏ qua email này.</p>";
                try { await _email.SendAsync(customer.Email, "AutoCare - Đặt lại mật khẩu", body); } catch { }
            }

            return Ok(new { message = "Nếu email tồn tại trong hệ thống, link đặt lại mật khẩu đã được gửi." });
        }

        // POST /api/customers/reset-password -> đặt lại mật khẩu bằng token
        [HttpPost("reset-password")]
        public async Task<IActionResult> ResetPassword([FromBody] ResetPasswordRequest req)
        {
            if (!ModelState.IsValid) return BadRequest(ModelState);

            var customer = await _context.Customers.FirstOrDefaultAsync(c => c.Email == req.Email);
            if (customer == null || customer.ResetToken != req.Token
                || customer.ResetTokenExpiry == null || customer.ResetTokenExpiry < DateTime.Now)
            {
                return BadRequest(new { message = "Liên kết đặt lại không hợp lệ hoặc đã hết hạn." });
            }

            customer.Password = BCrypt.Net.BCrypt.HashPassword(req.NewPassword);
            customer.ResetToken = null;        // vô hiệu hóa token sau khi dùng
            customer.ResetTokenExpiry = null;
            await _context.SaveChangesAsync();

            return Ok(new { message = "Đặt lại mật khẩu thành công. Vui lòng đăng nhập lại." });
        }
    }
}
