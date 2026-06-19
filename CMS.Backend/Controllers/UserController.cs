using CMS.Backend.Models;
using CMS.Data;
using CMS.Data.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CMS.Backend.Controllers
{
    // Quản lý tài khoản quản trị - CHỈ Admin mới được truy cập (phân quyền cấp cao)
    [Authorize(Roles = "Admin")]
    public class UserController : Controller
    {
        private readonly ApplicationDbContext _context;

        public UserController(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<IActionResult> Index()
        {
            var users = await _context.Users.OrderBy(u => u.Username).ToListAsync();
            return View(users);
        }

        public IActionResult Create() => View(new UserViewModel());

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> Create(UserViewModel model)
        {
            if (string.IsNullOrWhiteSpace(model.Password))
                ModelState.AddModelError(nameof(model.Password), "Mật khẩu là bắt buộc khi tạo tài khoản.");

            if (await _context.Users.AnyAsync(u => u.Username == model.Username))
                ModelState.AddModelError(nameof(model.Username), "Tên đăng nhập đã tồn tại.");

            if (!ModelState.IsValid) return View(model);

            var user = new User
            {
                Username = model.Username,
                FullName = model.FullName,
                Role = model.Role,
                // Băm mật khẩu một chiều bằng BCrypt trước khi lưu
                PasswordHash = BCrypt.Net.BCrypt.HashPassword(model.Password)
            };
            _context.Users.Add(user);
            await _context.SaveChangesAsync();
            TempData["Success"] = "Đã tạo tài khoản quản trị mới.";
            return RedirectToAction(nameof(Index));
        }

        public async Task<IActionResult> Edit(int id)
        {
            var user = await _context.Users.FindAsync(id);
            if (user == null) return NotFound();
            return View(new UserViewModel
            {
                Id = user.Id,
                Username = user.Username,
                FullName = user.FullName,
                Role = user.Role
            });
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> Edit(int id, UserViewModel model)
        {
            if (id != model.Id) return NotFound();

            // Tên đăng nhập trùng với tài khoản KHÁC?
            if (await _context.Users.AnyAsync(u => u.Username == model.Username && u.Id != id))
                ModelState.AddModelError(nameof(model.Username), "Tên đăng nhập đã tồn tại.");

            if (!ModelState.IsValid) return View(model);

            var user = await _context.Users.FindAsync(id);
            if (user == null) return NotFound();

            user.Username = model.Username;
            user.FullName = model.FullName;
            user.Role = model.Role;
            // Chỉ đổi mật khẩu khi người dùng nhập mật khẩu mới
            if (!string.IsNullOrWhiteSpace(model.Password))
                user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(model.Password);

            await _context.SaveChangesAsync();
            TempData["Success"] = "Đã cập nhật tài khoản.";
            return RedirectToAction(nameof(Index));
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> Delete(int id)
        {
            var user = await _context.Users.FindAsync(id);
            if (user == null) return NotFound();

            // Không cho tự xóa chính tài khoản đang đăng nhập
            if (user.Username == User.Identity?.Name)
            {
                TempData["Error"] = "Không thể xóa tài khoản bạn đang đăng nhập.";
                return RedirectToAction(nameof(Index));
            }
            _context.Users.Remove(user);
            await _context.SaveChangesAsync();
            TempData["Success"] = "Đã xóa tài khoản.";
            return RedirectToAction(nameof(Index));
        }
    }
}
