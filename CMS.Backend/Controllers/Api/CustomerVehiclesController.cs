using CMS.Backend.Models.Api;
using CMS.Data;
using CMS.Data.Entities;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CMS.Backend.Controllers.Api
{
    /// <summary>Web API "Xe của tôi" cho ReactJS — khách hàng lưu danh sách xe để đặt lịch / tra cứu không phải nhập lại.</summary>
    [Route("api/[controller]")]
    [ApiController]
    public class CustomerVehiclesController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        public CustomerVehiclesController(ApplicationDbContext context) => _context = context;

        // Chuẩn hóa dữ liệu trả về cho Frontend
        private static object ToDto(CustomerVehicle v) => new
        {
            v.Id, v.VehicleType, v.Name, v.LicensePlate
        };

        /// <summary>Danh sách xe đã lưu của một khách hàng.</summary>
        [HttpGet]
        public async Task<IActionResult> GetByCustomer([FromQuery] int customerId)
        {
            if (customerId <= 0) return BadRequest(new { message = "Thiếu mã khách hàng." });

            var vehicles = await _context.CustomerVehicles
                .Where(v => v.CustomerId == customerId)
                .OrderByDescending(v => v.Id)
                .Select(v => new { v.Id, v.VehicleType, v.Name, v.LicensePlate })
                .ToListAsync();

            return Ok(vehicles);
        }

        /// <summary>Thêm một xe vào "Xe của tôi".</summary>
        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CustomerVehicleRequest req)
        {
            if (!ModelState.IsValid) return BadRequest(ModelState);
            if (!await _context.Customers.AnyAsync(c => c.Id == req.CustomerId))
                return BadRequest(new { message = "Tài khoản không hợp lệ." });

            var vehicle = new CustomerVehicle
            {
                CustomerId = req.CustomerId,
                VehicleType = req.VehicleType.Trim(),
                Name = req.Name.Trim(),
                LicensePlate = string.IsNullOrWhiteSpace(req.LicensePlate) ? null : req.LicensePlate.Trim()
            };
            _context.CustomerVehicles.Add(vehicle);
            await _context.SaveChangesAsync();
            return Ok(ToDto(vehicle));
        }

        /// <summary>Sửa một xe đã lưu (kiểm tra đúng chủ sở hữu).</summary>
        [HttpPut("{id:int}")]
        public async Task<IActionResult> Update(int id, [FromBody] CustomerVehicleRequest req)
        {
            if (!ModelState.IsValid) return BadRequest(ModelState);

            var vehicle = await _context.CustomerVehicles.FindAsync(id);
            if (vehicle == null || vehicle.CustomerId != req.CustomerId)
                return NotFound(new { message = "Không tìm thấy xe." });

            vehicle.VehicleType = req.VehicleType.Trim();
            vehicle.Name = req.Name.Trim();
            vehicle.LicensePlate = string.IsNullOrWhiteSpace(req.LicensePlate) ? null : req.LicensePlate.Trim();
            await _context.SaveChangesAsync();
            return Ok(ToDto(vehicle));
        }

        /// <summary>Xóa một xe đã lưu (kiểm tra đúng chủ sở hữu).</summary>
        [HttpDelete("{id:int}")]
        public async Task<IActionResult> Delete(int id, [FromQuery] int customerId)
        {
            var vehicle = await _context.CustomerVehicles.FindAsync(id);
            if (vehicle == null || vehicle.CustomerId != customerId)
                return NotFound(new { message = "Không tìm thấy xe." });

            _context.CustomerVehicles.Remove(vehicle);
            await _context.SaveChangesAsync();
            return Ok(new { message = "Đã xóa xe." });
        }
    }
}
