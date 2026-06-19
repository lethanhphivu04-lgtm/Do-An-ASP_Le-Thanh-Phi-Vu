using CMS.Backend.Helpers;
using CMS.Data;
using CMS.Data.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CMS.Backend.Controllers
{
    // Quản trị Ngành hàng / Danh mục sản phẩm - CRUD + ảnh đại diện
    [Authorize]
    public class CategoryProductController : Controller
    {
        private readonly ApplicationDbContext _context;
        private readonly IFileUploadService _upload;

        public CategoryProductController(ApplicationDbContext context, IFileUploadService upload)
        {
            _context = context;
            _upload = upload;
        }

        public async Task<IActionResult> Index()
        {
            var list = await _context.CategoryProducts.Include(c => c.Products).ToListAsync();
            return View(list);
        }

        public IActionResult Create() => View();

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> Create(CategoryProduct model, IFormFile? imageFile)
        {
            if (!ModelState.IsValid) return View(model);
            var saved = await _upload.SaveImageAsync(imageFile, "categories");
            if (saved != null) model.ImageUrl = saved;
            _context.CategoryProducts.Add(model);
            await _context.SaveChangesAsync();
            TempData["Success"] = "Đã thêm ngành hàng mới.";
            return RedirectToAction(nameof(Index));
        }

        public async Task<IActionResult> Edit(int id)
        {
            var item = await _context.CategoryProducts.FindAsync(id);
            if (item == null) return NotFound();
            return View(item);
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> Edit(int id, CategoryProduct model, IFormFile? imageFile)
        {
            if (id != model.Id) return NotFound();
            if (!ModelState.IsValid) return View(model);
            var saved = await _upload.SaveImageAsync(imageFile, "categories");
            if (saved != null) model.ImageUrl = saved;
            _context.Update(model);
            await _context.SaveChangesAsync();
            TempData["Success"] = "Đã cập nhật ngành hàng.";
            return RedirectToAction(nameof(Index));
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> Delete(int id)
        {
            var item = await _context.CategoryProducts.Include(c => c.Products).FirstOrDefaultAsync(c => c.Id == id);
            if (item == null) return NotFound();
            if (item.Products != null && item.Products.Any())
            {
                TempData["Error"] = "Không thể xóa: ngành hàng đang chứa sản phẩm.";
                return RedirectToAction(nameof(Index));
            }
            _context.CategoryProducts.Remove(item);
            await _context.SaveChangesAsync();
            TempData["Success"] = "Đã xóa ngành hàng.";
            return RedirectToAction(nameof(Index));
        }
    }
}
