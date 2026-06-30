using CMS.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CMS.Backend.Controllers.Api
{
    /// <summary>Web API tra cứu dòng xe ↔ phụ tùng tương thích cho ReactJS (trang "Tra cứu xe").</summary>
    [Route("api/[controller]")]
    [ApiController]
    public class VehiclesController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        public VehiclesController(ApplicationDbContext context) => _context = context;

        /// <summary>Danh sách dòng xe (lọc theo hãng / từ khóa).</summary>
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

        /// <summary>Danh sách hãng xe cho dropdown lọc.</summary>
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

        /// <summary>Tra ngược: các dòng xe lắp vừa một phụ tùng (widget kiểm tra tương thích).</summary>
        [HttpGet("by-product/{productId:int}")]
        public async Task<IActionResult> GetByProduct(int productId)
        {
            var product = await _context.Products
                .Where(p => p.Id == productId)
                .Select(p => new
                {
                    p.Id,
                    p.Name,
                    p.ImageUrl,
                    CategoryProductName = p.CategoryProduct != null ? p.CategoryProduct.Name : null
                })
                .FirstOrDefaultAsync();

            if (product == null)
                return NotFound(new { message = "Sản phẩm không tồn tại." });

            // Đi qua bảng nối VehicleParts theo ProductId -> seek chỉ mục, không quét toàn bảng
            var vehicles = await _context.VehicleParts
                .Where(vp => vp.ProductId == productId)
                .OrderBy(vp => vp.Vehicle!.Brand).ThenBy(vp => vp.Vehicle!.Model)
                .Select(vp => new
                {
                    vp.Vehicle!.Id,
                    vp.Vehicle.Brand,
                    vp.Vehicle.Model,
                    vp.Vehicle.Year,
                    vp.Vehicle.Description,
                    vp.Vehicle.ImageUrl,
                    PartCount = vp.Vehicle.VehicleParts!.Count,
                    vp.Note
                })
                .ToListAsync();

            return Ok(new { product, vehicles });
        }

        /// <summary>Chi tiết dòng xe + danh sách phụ tùng tương thích.</summary>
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
