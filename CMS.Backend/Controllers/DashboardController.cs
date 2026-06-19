using CMS.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CMS.Backend.Controllers
{
    // Trang tổng quan quản trị - chỉ truy cập được sau khi đăng nhập
    [Authorize]
    public class DashboardController : Controller
    {
        private readonly ApplicationDbContext _context;

        public DashboardController(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<IActionResult> Index()
        {
            ViewBag.ProductCount = await _context.Products.CountAsync();
            ViewBag.PostCount = await _context.Posts.CountAsync();
            ViewBag.CustomerCount = await _context.Customers.CountAsync();
            ViewBag.OrderCount = await _context.Orders.CountAsync();
            ViewBag.LowStock = await _context.Products.CountAsync(p => p.StockQuantity < 10);
            return View();
        }
    }
}
