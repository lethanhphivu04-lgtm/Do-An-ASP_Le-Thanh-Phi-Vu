using CMS.Data;
using CMS.Data.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CMS.Backend.Controllers
{
    // Quản lý KHUNG GIỜ nhận đặt lịch bảo dưỡng. Khách phía React chỉ chọn được trong các khung này.
    [Authorize]
    public class AppointmentSlotController : Controller
    {
        private readonly ApplicationDbContext _context;
        public AppointmentSlotController(ApplicationDbContext context) => _context = context;

        // Danh sách khung giờ (kèm số lịch đã đặt) - mặc định xem các khung từ hôm nay trở đi
        public async Task<IActionResult> Index(bool showPast = false)
        {
            var today = DateTime.Today;
            var query = _context.AppointmentSlots
                .Include(s => s.Appointments)
                .AsQueryable();

            if (!showPast)
                query = query.Where(s => s.StartTime >= today);

            var slots = await query.OrderBy(s => s.StartTime).ToListAsync();
            ViewBag.ShowPast = showPast;
            return View(slots);
        }

        // ===== Thêm 1 khung giờ =====
        public IActionResult Create()
        {
            // Gợi ý mặc định: 8h sáng ngày mai
            return View(new AppointmentSlot { StartTime = DateTime.Today.AddDays(1).AddHours(8), Capacity = 3, IsActive = true });
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> Create(AppointmentSlot slot)
        {
            if (slot.StartTime < DateTime.Now)
                ModelState.AddModelError(nameof(slot.StartTime), "Khung giờ phải ở tương lai.");

            if (await _context.AppointmentSlots.AnyAsync(s => s.StartTime == slot.StartTime))
                ModelState.AddModelError(nameof(slot.StartTime), "Đã có khung giờ trùng thời điểm này.");

            if (!ModelState.IsValid) return View(slot);

            _context.AppointmentSlots.Add(slot);
            await _context.SaveChangesAsync();
            TempData["Success"] = "Đã thêm khung giờ.";
            return RedirectToAction(nameof(Index));
        }

        // ===== Sửa khung giờ =====
        public async Task<IActionResult> Edit(int id)
        {
            var slot = await _context.AppointmentSlots.FindAsync(id);
            if (slot == null) return NotFound();
            return View(slot);
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> Edit(int id, AppointmentSlot slot)
        {
            if (id != slot.Id) return NotFound();

            if (await _context.AppointmentSlots.AnyAsync(s => s.StartTime == slot.StartTime && s.Id != slot.Id))
                ModelState.AddModelError(nameof(slot.StartTime), "Đã có khung giờ trùng thời điểm này.");

            // Không cho giảm sức chứa thấp hơn số lịch đã đặt
            var booked = await _context.Appointments.CountAsync(a => a.AppointmentSlotId == id);
            if (slot.Capacity < booked)
                ModelState.AddModelError(nameof(slot.Capacity), $"Sức chứa không thể nhỏ hơn số lịch đã đặt ({booked}).");

            if (!ModelState.IsValid) return View(slot);

            _context.AppointmentSlots.Update(slot);
            await _context.SaveChangesAsync();
            TempData["Success"] = "Đã cập nhật khung giờ.";
            return RedirectToAction(nameof(Index));
        }

        // ===== Xóa khung giờ =====
        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> Delete(int id)
        {
            var slot = await _context.AppointmentSlots.FindAsync(id);
            if (slot == null) return NotFound();

            var booked = await _context.Appointments.CountAsync(a => a.AppointmentSlotId == id);
            if (booked > 0)
            {
                TempData["Error"] = $"Không thể xóa: khung giờ đang có {booked} lịch hẹn. Hãy tắt 'mở nhận' thay vì xóa.";
                return RedirectToAction(nameof(Index));
            }

            _context.AppointmentSlots.Remove(slot);
            await _context.SaveChangesAsync();
            TempData["Success"] = "Đã xóa khung giờ.";
            return RedirectToAction(nameof(Index));
        }

        // ===== Tạo loạt: sinh nhiều khung trong 1 ngày =====
        public IActionResult Generate()
        {
            ViewBag.Date = DateTime.Today.AddDays(1).ToString("yyyy-MM-dd");
            return View();
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> Generate(DateTime date, int fromHour, int toHour, int intervalMinutes, int capacity)
        {
            if (toHour <= fromHour || intervalMinutes < 15 || capacity < 1)
            {
                TempData["Error"] = "Tham số tạo loạt không hợp lệ (giờ kết thúc phải lớn hơn giờ bắt đầu, bước ≥ 15 phút).";
                return RedirectToAction(nameof(Generate));
            }

            // Các thời điểm đã tồn tại trong ngày -> bỏ qua để không tạo trùng
            var dayStart = date.Date;
            var dayEnd = dayStart.AddDays(1);
            var existing = await _context.AppointmentSlots
                .Where(s => s.StartTime >= dayStart && s.StartTime < dayEnd)
                .Select(s => s.StartTime)
                .ToListAsync();

            int created = 0;
            for (var t = dayStart.AddHours(fromHour); t < dayStart.AddHours(toHour); t = t.AddMinutes(intervalMinutes))
            {
                if (t < DateTime.Now) continue;            // bỏ giờ đã qua
                if (existing.Contains(t)) continue;        // bỏ trùng
                _context.AppointmentSlots.Add(new AppointmentSlot { StartTime = t, Capacity = capacity, IsActive = true });
                created++;
            }

            await _context.SaveChangesAsync();
            TempData["Success"] = created > 0 ? $"Đã tạo {created} khung giờ cho ngày {date:dd/MM/yyyy}." : "Không có khung giờ mới nào được tạo (có thể đã trùng hoặc đã qua).";
            return RedirectToAction(nameof(Index));
        }
    }
}
