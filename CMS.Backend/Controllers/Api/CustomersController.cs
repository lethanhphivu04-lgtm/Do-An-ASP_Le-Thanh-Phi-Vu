using CMS.Backend.Models.Api;
using CMS.Backend.Services;
using CMS.Data;
using CMS.Data.Entities;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Memory;

namespace CMS.Backend.Controllers.Api
{
    /// <summary>Web API tài khoản khách hàng cho ReactJS: đăng ký (OTP), đăng nhập, social login, quên/đặt lại mật khẩu, cập nhật hồ sơ.</summary>
    [Route("api/[controller]")]
    [ApiController]
    public class CustomersController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly IEmailService _email;
        private readonly IConfiguration _config;
        private readonly IMemoryCache _cache;

        // Tiền tố khóa cache cho mã OTP đăng ký (theo email, viết thường)
        private const string OtpKeyPrefix = "reg-otp:";

        // Phiên bản Điều khoản & Chính sách hiện hành (đồng bộ với data/legal.js phía React)
        private const string CurrentConsentVersion = "2026-06-27";

        public CustomersController(ApplicationDbContext context, IEmailService email, IConfiguration config, IMemoryCache cache)
        {
            _context = context;
            _email = email;
            _config = config;
            _cache = cache;
        }

        // Email đã bật gửi SMTP thật hay đang ở chế độ demo (lưu file)?
        private bool IsSmtpEnabled() =>
            bool.TryParse(_config["EmailSettings:Enabled"], out var en) && en
            && !string.IsNullOrWhiteSpace(_config["EmailSettings:User"]);

        // Bản ghi OTP lưu trong cache (mã + số lần nhập sai để chống dò)
        private class OtpEntry { public string Code { get; set; } = ""; public int Attempts { get; set; } }

        /// <summary>Gửi mã OTP 6 số về email để xác thực trước khi đăng ký.</summary>
        [HttpPost("send-otp")]
        public async Task<IActionResult> SendOtp([FromBody] SendOtpRequest req)
        {
            if (!ModelState.IsValid) return BadRequest(ModelState);

            var email = req.Email.Trim().ToLower();
            // Email đã tồn tại thì không cần gửi OTP (báo lỗi sớm cho người dùng)
            if (await _context.Customers.AnyAsync(c => c.Email == email))
                return Conflict(new { message = "Email này đã được đăng ký." });

            var code = Random.Shared.Next(0, 1_000_000).ToString("D6"); // 000000 - 999999
            _cache.Set(OtpKeyPrefix + email, new OtpEntry { Code = code }, TimeSpan.FromMinutes(5));

            var name = string.IsNullOrWhiteSpace(req.FullName) ? "bạn" : req.FullName;
            var body =
                $"<div style='font-family:Arial,sans-serif;color:#1f2937'>" +
                $"<p>Xin chào {System.Net.WebUtility.HtmlEncode(name)},</p>" +
                $"<p>Mã xác thực (OTP) đăng ký tài khoản AutoCare của bạn là:</p>" +
                $"<p style='font-size:30px;font-weight:bold;letter-spacing:8px;color:#ff6b00'>{code}</p>" +
                $"<p>Mã có hiệu lực trong <b>5 phút</b>. Vui lòng không chia sẻ mã này cho bất kỳ ai.</p>" +
                $"<p style='color:#6b7280;font-size:13px'>Nếu bạn không yêu cầu đăng ký, hãy bỏ qua email này.</p></div>";
            try { await _email.SendAsync(req.Email, "AutoCare - Mã xác thực đăng ký", body); } catch { }

            // Chế độ demo (chưa cấu hình Gmail SMTP): trả mã về để luồng đăng ký vẫn dùng được.
            // Khi đã bật SMTP thật, KHÔNG trả mã (người dùng phải lấy từ hộp thư Gmail).
            return Ok(new
            {
                message = IsSmtpEnabled()
                    ? "Mã OTP đã được gửi tới email của bạn. Vui lòng kiểm tra hộp thư (cả mục Spam)."
                    : "Đang ở chế độ demo (chưa cấu hình Gmail). Dùng mã hiển thị bên dưới để xác thực.",
                devOtp = IsSmtpEnabled() ? null : code
            });
        }

        /// <summary>Đăng ký tài khoản khách hàng (xác thực OTP, băm mật khẩu BCrypt, chống trùng email).</summary>
        [HttpPost("register")]
        public async Task<IActionResult> Register([FromBody] RegisterRequest req)
        {
            if (!ModelState.IsValid) return BadRequest(ModelState);

            // Bắt buộc đồng ý Điều khoản & Chính sách (chốt chặn cả phía server, không chỉ tin vào React)
            if (!req.Agreed)
                return BadRequest(new { message = "Vui lòng đồng ý với Điều khoản dịch vụ và Chính sách bảo mật để đăng ký." });

            // Kiểm tra trùng Email trước khi tạo
            var emailExists = await _context.Customers.AnyAsync(c => c.Email == req.Email);
            if (emailExists)
                return Conflict(new { message = "Email này đã được đăng ký." });

            // Xác thực mã OTP đã gửi về email (chống tạo tài khoản bằng email không có thật)
            var otpKey = OtpKeyPrefix + req.Email.Trim().ToLower();
            if (!_cache.TryGetValue(otpKey, out OtpEntry? entry) || entry == null)
                return BadRequest(new { message = "Mã OTP đã hết hạn. Vui lòng bấm gửi lại mã." });
            if (entry.Code != req.Otp.Trim())
            {
                // Quá 5 lần nhập sai thì hủy mã, buộc gửi lại (chống dò mã)
                if (++entry.Attempts >= 5) _cache.Remove(otpKey);
                return BadRequest(new { message = "Mã OTP không đúng. Vui lòng kiểm tra lại." });
            }

            var customer = new Customer
            {
                FullName = req.FullName,
                Email = req.Email,
                Phone = req.Phone,
                Address = req.Address,
                // Băm mật khẩu một chiều bằng BCrypt trước khi lưu
                Password = BCrypt.Net.BCrypt.HashPassword(req.Password),
                // Lưu vết đồng ý Điều khoản & Chính sách
                ConsentAgreedAt = DateTime.Now,
                ConsentVersion = CurrentConsentVersion
            };
            _context.Customers.Add(customer);
            await _context.SaveChangesAsync();
            _cache.Remove(otpKey); // dùng xong thì vô hiệu hóa mã OTP

            return Ok(new { customer.Id, customer.FullName, customer.Email, customer.Phone, customer.Address });
        }

        /// <summary>Đăng nhập bằng email + mật khẩu.</summary>
        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginRequest req)
        {
            if (!ModelState.IsValid) return BadRequest(ModelState);

            var customer = await _context.Customers.FirstOrDefaultAsync(c => c.Email == req.Email);
            if (customer == null || customer.Password == null || !BCrypt.Net.BCrypt.Verify(req.Password, customer.Password))
                return Unauthorized(new { message = "Email hoặc mật khẩu không đúng." });

            return Ok(new { customer.Id, customer.FullName, customer.Email, customer.Phone, customer.Address, customer.SocialProvider });
        }

        /// <summary>Khách hàng tự cập nhật hồ sơ (họ tên, SĐT, địa chỉ).</summary>
        [HttpPut("{id:int}")]
        public async Task<IActionResult> UpdateProfile(int id, [FromBody] UpdateProfileRequest req)
        {
            if (!ModelState.IsValid) return BadRequest(ModelState);

            var customer = await _context.Customers.FindAsync(id);
            if (customer == null)
                return NotFound(new { message = "Không tìm thấy tài khoản." });

            customer.FullName = req.FullName.Trim();
            customer.Phone = string.IsNullOrWhiteSpace(req.Phone) ? null : req.Phone.Trim();
            customer.Address = string.IsNullOrWhiteSpace(req.Address) ? null : req.Address.Trim();
            await _context.SaveChangesAsync();

            // Trả về cùng cấu trúc với login để Frontend cập nhật lại phiên đăng nhập
            return Ok(new { customer.Id, customer.FullName, customer.Email, customer.Phone, customer.Address, customer.SocialProvider });
        }

        /// <summary>Đăng nhập / tự tạo tài khoản qua Google hoặc Facebook.</summary>
        [HttpPost("social-login")]
        public async Task<IActionResult> SocialLogin([FromBody] SocialLoginRequest req)
        {
            if (!ModelState.IsValid) return BadRequest(ModelState);

            var provider = req.Provider.ToLower();
            if (provider != "google" && provider != "facebook")
                return BadRequest(new { message = "Provider không hợp lệ." });

            // Tìm theo SocialId + Provider trước (chính xác nhất)
            var customer = await _context.Customers
                .FirstOrDefaultAsync(c => c.SocialProvider == provider && c.SocialId == req.SocialId);

            // Nếu chưa có, tìm theo Email (trường hợp đã đăng ký local trước đó)
            if (customer == null)
            {
                customer = await _context.Customers.FirstOrDefaultAsync(c => c.Email == req.Email);
                if (customer != null)
                {
                    // Liên kết tài khoản local với mạng xã hội
                    customer.SocialProvider = provider;
                    customer.SocialId = req.SocialId;
                    await _context.SaveChangesAsync();
                }
            }

            // Tạo tài khoản mới nếu lần đầu đăng nhập qua social
            if (customer == null)
            {
                customer = new Customer
                {
                    FullName = req.FullName,
                    Email = req.Email,
                    SocialProvider = provider,
                    SocialId = req.SocialId,
                    // Không có mật khẩu — đăng nhập chỉ qua social
                    // Đăng nhập social = đồng ý thụ động (dòng "Bằng việc đăng nhập...") -> ghi nhận luôn
                    ConsentAgreedAt = DateTime.Now,
                    ConsentVersion = CurrentConsentVersion
                };
                _context.Customers.Add(customer);
                await _context.SaveChangesAsync();
            }

            // Tài khoản cũ chưa có dấu đồng ý -> ghi nhận lần đăng nhập này (đồng ý thụ động)
            if (customer.ConsentAgreedAt == null)
            {
                customer.ConsentAgreedAt = DateTime.Now;
                customer.ConsentVersion = CurrentConsentVersion;
                await _context.SaveChangesAsync();
            }

            return Ok(new { customer.Id, customer.FullName, customer.Email, customer.Phone, customer.Address, customer.SocialProvider });
        }

        /// <summary>Quên mật khẩu: sinh token + gửi email chứa link đặt lại.</summary>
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

        /// <summary>Đặt lại mật khẩu bằng token nhận từ email.</summary>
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
