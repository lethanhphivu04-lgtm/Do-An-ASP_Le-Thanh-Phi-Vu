using CMS.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CMS.Backend.Controllers.Api
{
    // Web API danh mục bài viết (blog) cho ReactJS
    [Route("api/[controller]")]
    [ApiController]
    public class CategoriesController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        public CategoriesController(ApplicationDbContext context) => _context = context;

        // GET /api/categories  -> danh sách danh mục blog
        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var data = await _context.Categories
                .Select(c => new { c.Id, c.Name, c.Description })
                .ToListAsync();
            return Ok(data);
        }
    }
}
