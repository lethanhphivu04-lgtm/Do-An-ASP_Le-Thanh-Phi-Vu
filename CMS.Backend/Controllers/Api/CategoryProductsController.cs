using CMS.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CMS.Backend.Controllers.Api
{
    /// <summary>Web API ngành hàng / danh mục sản phẩm cho ReactJS (CategoryMenu, bộ lọc Shop).</summary>
    [Route("api/[controller]")]
    [ApiController]
    public class CategoryProductsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        public CategoryProductsController(ApplicationDbContext context) => _context = context;

        /// <summary>Danh sách ngành hàng kèm số lượng sản phẩm.</summary>
        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var data = await _context.CategoryProducts
                .Select(c => new
                {
                    c.Id, c.Name, c.Description, c.ImageUrl,
                    ProductCount = c.Products!.Count()
                })
                .ToListAsync();
            return Ok(data);
        }
    }
}
