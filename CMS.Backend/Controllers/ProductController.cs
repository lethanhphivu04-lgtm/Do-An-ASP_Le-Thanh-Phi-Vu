using CMS.Backend.Helpers;
using CMS.Data;
using CMS.Data.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Rendering;
using Microsoft.EntityFrameworkCore;

namespace CMS.Backend.Controllers
{
    // Quản trị Sản phẩm - CRUD + phân trang + upload ảnh
    [Authorize]
    public class ProductController : Controller
    {
        private readonly ApplicationDbContext _context;
        private readonly IFileUploadService _upload;
        private const int PageSize = 5;

        public ProductController(ApplicationDbContext context, IFileUploadService upload)
        {
            _context = context;
            _upload = upload;
        }

        // Danh sách sản phẩm có phân trang (ProductGrid) + tìm kiếm theo tên
        public async Task<IActionResult> Index(int page = 1, string? keyword = null)
        {
            var query = _context.Products.Include(p => p.CategoryProduct).AsQueryable();
            if (!string.IsNullOrWhiteSpace(keyword))
                query = query.Where(p => p.Name.Contains(keyword));
            query = query.OrderByDescending(p => p.Id);

            ViewBag.Keyword = keyword;
            var model = await PaginatedList<Product>.CreateAsync(query, page, PageSize);
            return View(model);
        }

        public async Task<IActionResult> Create()
        {
            await PopulateCategories();
            return View(new Product());
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> Create(Product model, IFormFile? imageFile)
        {
            if (!ModelState.IsValid)
            {
                await PopulateCategories(model.CategoryProductId);
                return View(model);
            }
            var saved = await _upload.SaveImageAsync(imageFile, "products");
            if (saved != null) model.ImageUrl = saved;
            _context.Products.Add(model);
            await _context.SaveChangesAsync();
            TempData["Success"] = "Đã thêm sản phẩm mới.";
            return RedirectToAction(nameof(Index));
        }

        public async Task<IActionResult> Edit(int id)
        {
            var product = await _context.Products.FindAsync(id);
            if (product == null) return NotFound();
            await PopulateCategories(product.CategoryProductId);
            return View(product);
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> Edit(int id, Product model, IFormFile? imageFile)
        {
            if (id != model.Id) return NotFound();
            if (!ModelState.IsValid)
            {
                await PopulateCategories(model.CategoryProductId);
                return View(model);
            }
            var saved = await _upload.SaveImageAsync(imageFile, "products");
            if (saved != null) model.ImageUrl = saved;
            _context.Update(model);
            await _context.SaveChangesAsync();
            TempData["Success"] = "Đã cập nhật sản phẩm.";
            return RedirectToAction(nameof(Index));
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> Delete(int id)
        {
            var product = await _context.Products.FindAsync(id);
            if (product == null) return NotFound();
            _context.Products.Remove(product);
            await _context.SaveChangesAsync();
            TempData["Success"] = "Đã xóa sản phẩm.";
            return RedirectToAction(nameof(Index));
        }

        private async Task PopulateCategories(int? selected = null)
        {
            var cats = await _context.CategoryProducts.OrderBy(c => c.Name).ToListAsync();
            ViewBag.Categories = new SelectList(cats, "Id", "Name", selected);
        }
    }
}
