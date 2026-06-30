using System.Text;
using CMS.Backend.Models.Api;
using CMS.Backend.Services;
using CMS.Data;
using CMS.Data.Entities;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CMS.Backend.Controllers.Api
{
    /// <summary>Web API đặt hàng cho ReactJS (luồng Checkout): tạo đơn + trừ tồn kho, và lịch sử đơn của khách.</summary>
    [Route("api/[controller]")]
    [ApiController]
    public class OrdersController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly IEmailService _email;
        public OrdersController(ApplicationDbContext context, IEmailService email)
        {
            _context = context;
            _email = email;
        }

        /// <summary>Tạo đơn hàng mới + trừ tồn kho trong một transaction; gửi email xác nhận.</summary>
        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CheckoutRequest req)
        {
            if (!ModelState.IsValid) return BadRequest(ModelState);

            // Khách hàng phải tồn tại
            var customer = await _context.Customers.FindAsync(req.CustomerId);
            if (customer == null)
                return BadRequest(new { message = "Khách hàng không hợp lệ. Vui lòng đăng nhập lại." });

            // Gộp các dòng trùng ProductId để tính tồn kho chính xác
            var merged = req.Items
                .Where(i => i.Quantity > 0)
                .GroupBy(i => i.ProductId)
                .Select(g => new { ProductId = g.Key, Quantity = g.Sum(x => x.Quantity) })
                .ToList();

            if (merged.Count == 0)
                return BadRequest(new { message = "Giỏ hàng trống." });

            using var tx = await _context.Database.BeginTransactionAsync();

            var order = new Order
            {
                CustomerId = req.CustomerId,
                OrderDate = DateTime.Now,
                Status = 0, // Chờ duyệt
                PaymentMethod = req.PaymentMethod,
                Notes = req.Notes,
                OrderDetails = new List<OrderDetail>()
            };

            // Lưu lại tên SP để dựng nội dung email xác nhận
            var emailLines = new List<(string Name, int Qty, decimal Price)>();

            foreach (var item in merged)
            {
                var product = await _context.Products.FindAsync(item.ProductId);
                if (product == null)
                    return BadRequest(new { message = $"Sản phẩm #{item.ProductId} không tồn tại." });

                // Chặn vượt tồn kho ở phía server (không chỉ tin vào React)
                if (product.StockQuantity < item.Quantity)
                    return BadRequest(new { message = $"Sản phẩm \"{product.Name}\" chỉ còn {product.StockQuantity} trong kho." });

                product.StockQuantity -= item.Quantity; // Trừ tồn kho
                order.OrderDetails.Add(new OrderDetail
                {
                    ProductId = product.Id,
                    Quantity = item.Quantity,
                    UnitPrice = product.Price // Chốt giá tại thời điểm mua
                });
                emailLines.Add((product.Name, item.Quantity, product.Price));
            }

            _context.Orders.Add(order);
            await _context.SaveChangesAsync();
            await tx.CommitAsync();

            var total = order.OrderDetails.Sum(d => d.Quantity * d.UnitPrice);

            // Gửi email xác nhận đơn hàng cho khách (không để lỗi email làm hỏng đơn)
            try { await _email.SendAsync(customer.Email, $"AutoCare - Xác nhận đơn hàng #{order.Id}", BuildOrderEmail(order, customer, emailLines, total)); }
            catch { /* đã log trong EmailService */ }

            return Ok(new { orderId = order.Id, total, message = "Đặt hàng thành công!" });
        }

        /// <summary>Lịch sử đơn hàng của một khách hàng.</summary>
        [HttpGet("my/{customerId}")]
        public async Task<IActionResult> GetMyOrders(int customerId)
        {
            var orders = await _context.Orders
                .Where(o => o.CustomerId == customerId)
                .OrderByDescending(o => o.OrderDate)
                .Select(o => new
                {
                    o.Id,
                    o.OrderDate,
                    o.Status,
                    o.PaymentMethod,
                    o.Notes,
                    Total = o.OrderDetails!.Sum(d => d.Quantity * d.UnitPrice),
                    ItemCount = o.OrderDetails!.Sum(d => d.Quantity),
                    Items = o.OrderDetails!.Select(d => new
                    {
                        d.ProductId,
                        ProductName = d.Product!.Name,
                        d.Quantity,
                        d.UnitPrice,
                    })
                })
                .ToListAsync();

            return Ok(orders);
        }

        // Dựng nội dung HTML email xác nhận đơn hàng
        private static string BuildOrderEmail(Order order, Customer customer, List<(string Name, int Qty, decimal Price)> lines, decimal total)
        {
            var sb = new StringBuilder();
            sb.Append($"<p>Xin chào <strong>{customer.FullName}</strong>,</p>");
            sb.Append($"<p>Cảm ơn bạn đã đặt hàng tại AutoCare. Mã đơn hàng của bạn là <strong>#{order.Id}</strong> (ngày {order.OrderDate:dd/MM/yyyy HH:mm}).</p>");
            sb.Append("<table border='1' cellpadding='8' cellspacing='0' style='border-collapse:collapse'>");
            sb.Append("<tr style='background:#f1f5f9'><th>Sản phẩm</th><th>SL</th><th>Đơn giá</th><th>Thành tiền</th></tr>");
            foreach (var l in lines)
                sb.Append($"<tr><td>{l.Name}</td><td align='center'>{l.Qty}</td><td align='right'>{l.Price:#,##0} đ</td><td align='right'>{(l.Qty * l.Price):#,##0} đ</td></tr>");
            sb.Append($"<tr><td colspan='3' align='right'><strong>Tổng cộng</strong></td><td align='right'><strong>{total:#,##0} đ</strong></td></tr>");
            sb.Append("</table>");
            if (!string.IsNullOrWhiteSpace(order.Notes)) sb.Append($"<p>Ghi chú: {order.Notes}</p>");
            sb.Append("<p>Chúng tôi sẽ liên hệ và giao hàng sớm nhất. Trân trọng,<br/>AutoCare.</p>");
            return sb.ToString();
        }
    }
}
