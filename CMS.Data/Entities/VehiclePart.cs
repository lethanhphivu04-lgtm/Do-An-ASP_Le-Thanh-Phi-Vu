using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace CMS.Data.Entities
{
    // Bảng nối nhiều-nhiều: một dòng xe (Vehicle) dùng được nhiều phụ tùng (Product)
    // và một phụ tùng có thể lắp cho nhiều dòng xe.
    public class VehiclePart
    {
        [Key]
        public int Id { get; set; }

        public int VehicleId { get; set; }

        public int ProductId { get; set; }

        // Ghi chú lắp đặt, ví dụ "Dùng cho bản phun xăng điện tử"
        [StringLength(200)]
        public string? Note { get; set; }

        [ForeignKey("VehicleId")]
        public virtual Vehicle? Vehicle { get; set; }

        [ForeignKey("ProductId")]
        public virtual Product? Product { get; set; }
    }
}
