using CMS.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CMS.Backend.Controllers.Api
{
    // Web API tra cứu dòng xe ↔ phụ tùng tương thích cho ReactJS (trang "Tra cứu xe")
    [Route("api/[controller]")]
    [ApiController]
    public class VehiclesController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        public VehiclesController(ApplicationDbContext context) => _context = context;

        // GET /api/vehicles?brand=&keyword= -> danh sách dòng xe (có lọc)
        [HttpGet]
        public async Task<IActionResult> GetAll([FromQuery] string? brand, [FromQuery] string? keyword)
        {
            var query = _context.Vehicles.AsQueryable();

            if (!string.IsNullOrWhiteSpace(brand))
                query = query.Where(v => v.Brand == brand);
            if (!string.IsNullOrWhiteSpace(keyword))
                query = query.Where(v => v.Brand.Contains(keyword) || v.Model.Contains(keyword));

            var list = await query
                .OrderBy(v => v.Brand).ThenBy(v => v.Model)
                .Select(v => new
                {
                    v.Id,
                    v.Brand,
                    v.Model,
                    v.Year,
                    v.Description,
                    v.ImageUrl,
                    PartCount = v.VehicleParts!.Count
                })
                .ToListAsync();

            return Ok(list);
        }

        // GET /api/vehicles/brands -> danh sách hãng xe (cho dropdown lọc)
        [HttpGet("brands")]
        public async Task<IActionResult> GetBrands()
        {
            var brands = await _context.Vehicles
                .Select(v => v.Brand)
                .Distinct()
                .OrderBy(b => b)
                .ToListAsync();
            return Ok(brands);
        }

        // GET /api/vehicles/{id} -> chi tiết dòng xe + danh sách phụ tùng tương thích
        [HttpGet("{id:int}")]
        public async Task<IActionResult> GetDetail(int id)
        {
            var vehicle = await _context.Vehicles
                .Include(v => v.VehicleParts!).ThenInclude(vp => vp.Product!).ThenInclude(p => p.CategoryProduct)
                .FirstOrDefaultAsync(v => v.Id == id);

            if (vehicle == null)
                return NotFound(new { message = "Không tìm thấy dòng xe." });

            return Ok(new
            {
                vehicle.Id,
                vehicle.Brand,
                vehicle.Model,
                vehicle.Year,
                vehicle.Description,
                vehicle.ImageUrl,
                Parts = vehicle.VehicleParts!
                    .Where(vp => vp.Product != null)
                    .Select(vp => new
                    {
                        vp.Note,
                        Product = new
                        {
                            vp.Product!.Id,
                            vp.Product.Name,
                            vp.Product.Price,
                            vp.Product.ImageUrl,
                            vp.Product.StockQuantity,
                            CategoryProductName = vp.Product.CategoryProduct != null ? vp.Product.CategoryProduct.Name : null
                        }
                    })
            });
        }
    }
}
