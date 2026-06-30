using CMS.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CMS.Backend.Controllers.Api
{
    /// <summary>Web API sản phẩm cho ReactJS (Shop, ProductDetail, ProductGrid trang chủ).</summary>
    [Route("api/[controller]")]
    [ApiController]
    public class ProductsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        public ProductsController(ApplicationDbContext context) => _context = context;

        /// <summary>Danh sách sản phẩm; lọc động theo ngành hàng / từ khóa tên / khoảng giá.</summary>
        [HttpGet]
        public async Task<IActionResult> GetAll(
            [FromQuery] int? categoryProductId,
            [FromQuery] string? keyword,
            [FromQuery] decimal? minPrice,
            [FromQuery] decimal? maxPrice)
        {
            var query = _context.Products.Include(p => p.CategoryProduct).AsQueryable();

            if (categoryProductId.HasValue)
                query = query.Where(p => p.CategoryProductId == categoryProductId.Value);
            if (!string.IsNullOrWhiteSpace(keyword))
                query = query.Where(p => p.Name.Contains(keyword));
            if (minPrice.HasValue)
                query = query.Where(p => p.Price >= minPrice.Value);
            if (maxPrice.HasValue)
                query = query.Where(p => p.Price <= maxPrice.Value);

            var list = await query.OrderByDescending(p => p.Id).ToListAsync();
            return Ok(list.Select(ToDto));
        }

        /// <summary>Chi tiết một sản phẩm theo Id.</summary>
        [HttpGet("{id:int}")]
        public async Task<IActionResult> GetDetail(int id)
        {
            var product = await _context.Products
                .Include(p => p.CategoryProduct)
                .FirstOrDefaultAsync(p => p.Id == id);

            if (product == null)
                return NotFound(new { message = "Sản phẩm không tồn tại." });
            return Ok(ToDto(product));
        }

        /// <summary>3 sản phẩm mới nhất cho khu "Sản phẩm mới" trang chủ.</summary>
        [HttpGet("new")]
        public async Task<IActionResult> GetNewest()
        {
            var list = await _context.Products
                .Include(p => p.CategoryProduct)
                .OrderByDescending(p => p.Id)
                .Take(3)
                .ToListAsync();
            return Ok(list.Select(ToDto));
        }

        /// <summary>3 sản phẩm bán chạy (IsHot) cho khu "Hot" trang chủ.</summary>
        [HttpGet("hot")]
        public async Task<IActionResult> GetHot()
        {
            var list = await _context.Products
                .Include(p => p.CategoryProduct)
                .Where(p => p.IsHot)
                .OrderByDescending(p => p.Id)
                .Take(3)
                .ToListAsync();
            return Ok(list.Select(ToDto));
        }

        // Hình chiếu sản phẩm sang đối tượng JSON gọn (kèm tên ngành hàng) - chạy trong bộ nhớ
        private static object ToDto(CMS.Data.Entities.Product p) => new
        {
            p.Id,
            p.Name,
            p.Description,
            p.Price,
            p.StockQuantity,
            p.ImageUrl,
            p.IsHot,
            p.CategoryProductId,
            CategoryProductName = p.CategoryProduct?.Name
        };
    }
}
