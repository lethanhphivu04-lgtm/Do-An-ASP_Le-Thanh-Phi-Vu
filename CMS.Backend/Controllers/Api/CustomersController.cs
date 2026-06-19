using CMS.Backend.Models.Api;
using CMS.Data;
using CMS.Data.Entities;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CMS.Backend.Controllers.Api
{
    // Web API tài khoản khách hàng cho ReactJS (đăng ký / đăng nhập)
    [Route("api/[controller]")]
    [ApiController]
    public class CustomersController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        public CustomersController(ApplicationDbContext context) => _context = context;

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
    }
}
