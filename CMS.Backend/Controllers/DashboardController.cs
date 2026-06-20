using System.Globalization;
using System.Text.Json;
using CMS.Backend.Helpers;
using CMS.Data;
using CMS.Data.Entities;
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

        public async Task<IActionResult> Index(int page = 1)
        {
            // Nạp toàn bộ đơn hàng kèm chi tiết để tính doanh thu (Quantity * UnitPrice)
            var orders = await _context.Orders
                .Include(o => o.OrderDetails)
                .ToListAsync();

            decimal Revenue(Order o) => o.OrderDetails?.Sum(d => d.Quantity * d.UnitPrice) ?? 0;

            // --- Thẻ thống kê ---
            ViewBag.TotalRevenue = orders.Sum(Revenue);
            ViewBag.TotalOrders = orders.Count;
            ViewBag.TotalCustomers = await _context.Customers.CountAsync();
            ViewBag.TotalProducts = await _context.Products.CountAsync();

            // --- Tỷ lệ tăng trưởng doanh thu: tháng này so với tháng trước ---
            var now = DateTime.Now;
            decimal RevInMonth(int year, int month) =>
                orders.Where(o => o.OrderDate.Year == year && o.OrderDate.Month == month).Sum(Revenue);

            var thisMonth = RevInMonth(now.Year, now.Month);
            var prev = now.AddMonths(-1);
            var lastMonth = RevInMonth(prev.Year, prev.Month);
            decimal growth = lastMonth == 0
                ? (thisMonth > 0 ? 100 : 0)
                : Math.Round((thisMonth - lastMonth) / lastMonth * 100, 1);
            ViewBag.Growth = growth;
            ViewBag.ThisMonthRevenue = thisMonth;

            // --- Biểu đồ doanh thu 6 tháng gần nhất ---
            var labels = new List<string>();
            var values = new List<decimal>();
            for (int i = 5; i >= 0; i--)
            {
                var m = now.AddMonths(-i);
                labels.Add($"T{m.Month}/{m.Year}");
                values.Add(RevInMonth(m.Year, m.Month));
            }
            ViewBag.ChartLabels = JsonSerializer.Serialize(labels);
            ViewBag.ChartValues = JsonSerializer.Serialize(values);

            // --- Cảnh báo / thông báo (dữ liệu thật) ---
            int lowStock = await _context.Products.CountAsync(p => p.StockQuantity < 10);
            int pending = orders.Count(o => o.Status == 0);
            ViewBag.LowStock = lowStock;
            ViewBag.PendingOrders = pending;

            int pendingAppts = await _context.Appointments.CountAsync(a => a.Status == 0);

            var notifications = new List<string>();
            if (pending > 0) notifications.Add($"Có {pending} đơn hàng đang chờ duyệt.");
            if (pendingAppts > 0) notifications.Add($"Có {pendingAppts} lịch hẹn gara chờ xác nhận.");
            if (lowStock > 0) notifications.Add($"Có {lowStock} sản phẩm sắp hết hàng (tồn < 10).");
            ViewBag.Notifications = notifications;
            ViewBag.NotifyCount = notifications.Count;

            // --- Bảng đơn hàng mới nhất (có phân trang) ---
            var orderQuery = _context.Orders
                .Include(o => o.Customer)
                .Include(o => o.OrderDetails)
                .OrderByDescending(o => o.OrderDate);
            var latest = await PaginatedList<Order>.CreateAsync(orderQuery, page, 5);
            return View(latest);
        }
    }
}
