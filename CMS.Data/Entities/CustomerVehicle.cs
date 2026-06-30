using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace CMS.Data.Entities
{
    // Xe đã lưu của khách hàng ("Xe của tôi"). Giúp khách không phải nhập lại thông tin xe
    // mỗi lần đặt lịch, và có thể dùng lại cho tính năng kiểm tra tương thích phụ tùng.
    public class CustomerVehicle
    {
        [Key]
        public int Id { get; set; }

        [Required]
        public int CustomerId { get; set; }

        // Loại xe: Xe máy | Ô tô | Xe tải
        [Required, StringLength(20)]
        public string VehicleType { get; set; } = string.Empty;

        // Tên / đời xe, vd "Honda Wave Alpha 2019"
        [Required(ErrorMessage = "Vui lòng nhập tên xe"), StringLength(150)]
        public string Name { get; set; } = string.Empty;

        // Biển số (tùy chọn)
        [StringLength(20)]
        public string? LicensePlate { get; set; }

        public DateTime CreatedDate { get; set; } = DateTime.Now;

        [ForeignKey("CustomerId")]
        public virtual Customer? Customer { get; set; }
    }
}
