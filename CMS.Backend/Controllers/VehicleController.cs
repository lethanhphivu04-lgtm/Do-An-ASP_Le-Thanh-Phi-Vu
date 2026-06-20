using CMS.Backend.Helpers;
using CMS.Data;
using CMS.Data.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Rendering;
using Microsoft.EntityFrameworkCore;

namespace CMS.Backend.Controllers
{
    // Quản trị Dòng xe + gán phụ tùng tương thích (tính năng tra cứu xe ↔ phụ tùng)
    [Authorize]
    public class VehicleController : Controller
    {
        private readonly ApplicationDbContext _context;
        private readonly IFileUploadService _upload;

        public VehicleController(ApplicationDbContext context, IFileUploadService upload)
        {
            _context = context;
            _upload = upload;
        }

        public async Task<IActionResult> Index()
        {
            var list = await _context.Vehicles
                .Include(v => v.VehicleParts)
                .OrderBy(v => v.Brand).ThenBy(v => v.Model)
                .ToListAsync();
            return View(list);
        }

        public IActionResult Create() => View();

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> Create(Vehicle vehicle, IFormFile? imageFile)
        {
            if (!ModelState.IsValid) return View(vehicle);
            var saved = await _upload.SaveImageAsync(imageFile, "vehicles");
            if (saved != null) vehicle.ImageUrl = saved;
            _context.Vehicles.Add(vehicle);
            await _context.SaveChangesAsync();
            TempData["Success"] = "Đã thêm dòng xe mới.";
            return RedirectToAction(nameof(Index));
        }

        public async Task<IActionResult> Edit(int id)
        {
            var item = await _context.Vehicles.FindAsync(id);
            if (item == null) return NotFound();
            return View(item);
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> Edit(int id, Vehicle vehicle, IFormFile? imageFile)
        {
            if (id != vehicle.Id) return NotFound();
            if (!ModelState.IsValid) return View(vehicle);
            var saved = await _upload.SaveImageAsync(imageFile, "vehicles");
            if (saved != null) vehicle.ImageUrl = saved;
            _context.Update(vehicle);
            await _context.SaveChangesAsync();
            TempData["Success"] = "Đã cập nhật dòng xe.";
            return RedirectToAction(nameof(Index));
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> Delete(int id)
        {
            var item = await _context.Vehicles.FindAsync(id);
            if (item == null) return NotFound();
            _context.Vehicles.Remove(item); // VehicleParts xóa lan theo cấu hình Cascade
            await _context.SaveChangesAsync();
            TempData["Success"] = "Đã xóa dòng xe.";
            return RedirectToAction(nameof(Index));
        }

        // --- Quản lý phụ tùng tương thích của một dòng xe ---
        public async Task<IActionResult> ManageParts(int id)
        {
            var vehicle = await _context.Vehicles
                .Include(v => v.VehicleParts!).ThenInclude(vp => vp.Product)
                .FirstOrDefaultAsync(v => v.Id == id);
            if (vehicle == null) return NotFound();

            // Danh sách sản phẩm chưa gắn vào xe này (để chọn thêm)
            var linkedIds = vehicle.VehicleParts?.Select(vp => vp.ProductId).ToList() ?? new List<int>();
            var available = await _context.Products
                .Where(p => !linkedIds.Contains(p.Id))
                .OrderBy(p => p.Name)
                .ToListAsync();
            ViewBag.AvailableProducts = new SelectList(available, "Id", "Name");

            return View(vehicle);
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> AddPart(int vehicleId, int productId, string? note)
        {
            var exists = await _context.VehicleParts
                .AnyAsync(vp => vp.VehicleId == vehicleId && vp.ProductId == productId);
            if (exists)
            {
                TempData["Error"] = "Phụ tùng này đã được gắn cho dòng xe.";
            }
            else
            {
                _context.VehicleParts.Add(new VehiclePart { VehicleId = vehicleId, ProductId = productId, Note = note });
                await _context.SaveChangesAsync();
                TempData["Success"] = "Đã thêm phụ tùng tương thích.";
            }
            return RedirectToAction(nameof(ManageParts), new { id = vehicleId });
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> RemovePart(int id, int vehicleId)
        {
            var vp = await _context.VehicleParts.FindAsync(id);
            if (vp != null)
            {
                _context.VehicleParts.Remove(vp);
                await _context.SaveChangesAsync();
                TempData["Success"] = "Đã gỡ phụ tùng khỏi dòng xe.";
            }
            return RedirectToAction(nameof(ManageParts), new { id = vehicleId });
        }
    }
}
