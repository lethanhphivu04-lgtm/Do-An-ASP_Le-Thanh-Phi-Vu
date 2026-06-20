using CMS.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CMS.Backend.Controllers
{
    // Quản lý Lịch hẹn bảo dưỡng tại gara - xem, chi tiết, cập nhật trạng thái
    [Authorize]
    public class AppointmentController : Controller
    {
        private readonly ApplicationDbContext _context;

        public AppointmentController(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<IActionResult> Index()
        {
            var appointments = await _context.Appointments
                .OrderByDescending(a => a.AppointmentDate)
                .ToListAsync();
            return View(appointments);
        }

        public async Task<IActionResult> Details(int id)
        {
            var appt = await _context.Appointments
                .Include(a => a.Customer)
                .FirstOrDefaultAsync(a => a.Id == id);
            if (appt == null) return NotFound();
            return View(appt);
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> UpdateStatus(int id, int status)
        {
            var appt = await _context.Appointments.FindAsync(id);
            if (appt == null) return NotFound();
            appt.Status = status;
            await _context.SaveChangesAsync();
            TempData["Success"] = "Đã cập nhật trạng thái lịch hẹn.";
            return RedirectToAction(nameof(Details), new { id });
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> Delete(int id)
        {
            var appt = await _context.Appointments.FindAsync(id);
            if (appt == null) return NotFound();
            _context.Appointments.Remove(appt);
            await _context.SaveChangesAsync();
            TempData["Success"] = "Đã xóa lịch hẹn.";
            return RedirectToAction(nameof(Index));
        }
    }
}
