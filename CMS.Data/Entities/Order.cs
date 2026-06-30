using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace CMS.Data.Entities
{
    // Đơn hàng do khách đặt từ trang Frontend
    public class Order
    {
        [Key]
        public int Id { get; set; }

        public DateTime OrderDate { get; set; } = DateTime.Now;

        public int CustomerId { get; set; }

        // 0: Chờ duyệt | 1: Đang giao | 2: Đã hoàn tất
        public int Status { get; set; } = 0;

        // 0: Thanh toán khi nhận hàng (COD) | 1: Chuyển khoản ngân hàng
        public int PaymentMethod { get; set; } = 0;

        public string? Notes { get; set; }

        [ForeignKey("CustomerId")]
        public virtual Customer? Customer { get; set; }

        public virtual ICollection<OrderDetail>? OrderDetails { get; set; }
    }
}
