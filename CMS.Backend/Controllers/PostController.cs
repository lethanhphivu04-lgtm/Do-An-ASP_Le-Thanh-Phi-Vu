using CMS.Backend.Helpers;
using CMS.Data;
using CMS.Data.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Rendering;
using Microsoft.EntityFrameworkCore;

namespace CMS.Backend.Controllers
{
    // Quản trị Bài viết - CRUD + CKEditor + upload ảnh + phân trang
    [Authorize]
    public class PostController : Controller
    {
        private readonly ApplicationDbContext _context;
        private readonly IFileUploadService _upload;
        private const int PageSize = 5;

        public PostController(ApplicationDbContext context, IFileUploadService upload)
        {
            _context = context;
            _upload = upload;
        }

        // Danh sách bài viết có phân trang (PostGrid)
        public async Task<IActionResult> Index(int page = 1)
        {
            var query = _context.Posts.Include(p => p.Category).OrderByDescending(p => p.CreatedDate);
            var model = await PaginatedList<Post>.CreateAsync(query, page, PageSize);
            return View(model);
        }

        public async Task<IActionResult> Create()
        {
            await PopulateCategories();
            return View(new Post());
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> Create(Post model, IFormFile? imageFile)
        {
            if (!ModelState.IsValid)
            {
                await PopulateCategories(model.CategoryId);
                return View(model);
            }

            var saved = await _upload.SaveImageAsync(imageFile, "posts");
            if (saved != null) model.ImageUrl = saved;
            model.CreatedDate = DateTime.Now;

            _context.Posts.Add(model);
            await _context.SaveChangesAsync();
            TempData["Success"] = "Đã đăng bài viết mới.";
            return RedirectToAction(nameof(Index));
        }

        public async Task<IActionResult> Edit(int id)
        {
            var post = await _context.Posts.FindAsync(id);
            if (post == null) return NotFound();
            await PopulateCategories(post.CategoryId);
            return View(post);
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> Edit(int id, Post model, IFormFile? imageFile)
        {
            if (id != model.Id) return NotFound();
            if (!ModelState.IsValid)
            {
                await PopulateCategories(model.CategoryId);
                return View(model);
            }

            var saved = await _upload.SaveImageAsync(imageFile, "posts");
            if (saved != null) model.ImageUrl = saved; // chỉ đổi ảnh khi có tải lên ảnh mới

            _context.Update(model);
            await _context.SaveChangesAsync();
            TempData["Success"] = "Đã cập nhật bài viết.";
            return RedirectToAction(nameof(Index));
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> Delete(int id)
        {
            var post = await _context.Posts.FindAsync(id);
            if (post == null) return NotFound();
            _context.Posts.Remove(post);
            await _context.SaveChangesAsync();
            TempData["Success"] = "Đã xóa bài viết.";
            return RedirectToAction(nameof(Index));
        }

        // Endpoint cho CKEditor SimpleUpload: nhận file "upload", trả JSON { url }
        [HttpPost]
        [IgnoreAntiforgeryToken]
        public async Task<IActionResult> UploadImage(IFormFile upload)
        {
            try
            {
                var url = await _upload.SaveImageAsync(upload, "editor");
                // CKEditor 5 SimpleUpload đọc thuộc tính "url" khi thành công (HTTP 2xx)
                return Ok(new { url });
            }
            catch (Exception ex)
            {
                // CKEditor 5 hiển thị lỗi từ error.message khi nhận status không phải 2xx
                return BadRequest(new { error = new { message = ex.Message } });
            }
        }

        private async Task PopulateCategories(int? selected = null)
        {
            var cats = await _context.Categories.OrderBy(c => c.Name).ToListAsync();
            ViewBag.Categories = new SelectList(cats, "Id", "Name", selected);
        }
    }
}
