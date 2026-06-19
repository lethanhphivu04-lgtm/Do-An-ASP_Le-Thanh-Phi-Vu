using CMS.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CMS.Backend.Controllers.Api
{
    // Web API bài viết tin tức cho ReactJS (trang Blog & BlogDetail)
    [Route("api/[controller]")]
    [ApiController]
    public class PostsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        public PostsController(ApplicationDbContext context) => _context = context;

        // GET /api/posts?categoryId=  -> danh sách bài viết, lọc theo danh mục nếu có
        [HttpGet]
        public async Task<IActionResult> GetAll([FromQuery] int? categoryId)
        {
            var query = _context.Posts.AsQueryable();
            if (categoryId.HasValue)
                query = query.Where(p => p.CategoryId == categoryId.Value);

            var data = await query
                .OrderByDescending(p => p.CreatedDate)
                .Select(p => new
                {
                    p.Id, p.Title, p.Summary, p.ImageUrl, p.CreatedDate,
                    p.CategoryId,
                    CategoryName = p.Category!.Name
                })
                .ToListAsync();
            return Ok(data);
        }

        // GET /api/posts/{id}  -> chi tiết bài viết (kèm Content HTML từ CKEditor)
        [HttpGet("{id:int}")]
        public async Task<IActionResult> GetDetail(int id)
        {
            var post = await _context.Posts
                .Where(p => p.Id == id)
                .Select(p => new
                {
                    p.Id, p.Title, p.Summary, p.Content, p.ImageUrl, p.CreatedDate,
                    p.CategoryId, CategoryName = p.Category!.Name
                })
                .FirstOrDefaultAsync();

            if (post == null)
                return NotFound(new { message = "Bài viết không tồn tại hoặc đã bị gỡ." });
            return Ok(post);
        }
    }
}
