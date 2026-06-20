using System.ComponentModel.DataAnnotations;

namespace CMS.Data.Entities
{
    // Dòng xe trong cơ sở dữ liệu tra cứu phụ tùng tương thích (tính năng thực tế của AutoCare)
    public class Vehicle
    {
        [Key]
        public int Id { get; set; }

        [Required(ErrorMessage = "Hãng xe không được để trống")]
        [StringLength(100)]
        public string Brand { get; set; } = string.Empty; // Honda, Yamaha, Toyota...

        [Required(ErrorMessage = "Dòng xe không được để trống")]
        [StringLength(100)]
        public string Model { get; set; } = string.Empty; // Wave Alpha, Exciter, Vios...

        // Năm sản xuất (tùy chọn) - phục vụ lọc tra cứu
        public int? Year { get; set; }

        public string? Description { get; set; }

        public string? ImageUrl { get; set; }

        // Danh sách phụ tùng tương thích với dòng xe này
        public virtual ICollection<VehiclePart>? VehicleParts { get; set; }
    }
}
