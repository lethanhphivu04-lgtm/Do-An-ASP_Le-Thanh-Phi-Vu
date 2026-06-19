using System.ComponentModel.DataAnnotations;

namespace CMS.Data.Entities
{
    // Danh mục sản phẩm / ngành hàng (vd: Dầu nhớt, Lốp xe, Phụ tùng động cơ, Ắc quy)
    public class CategoryProduct
    {
        [Key]
        public int Id { get; set; }

        [Required(ErrorMessage = "Tên danh mục không được để trống")]
        [StringLength(100)]
        public string Name { get; set; } = string.Empty;

        public string? Description { get; set; }

        // Ảnh đại diện ngành hàng - dùng cho khối CategoryMenu dạng ô tròn/vuông trên trang chủ
        public string? ImageUrl { get; set; }

        // Quan hệ: Một danh mục có nhiều sản phẩm
        public virtual ICollection<Product>? Products { get; set; }
    }
}
