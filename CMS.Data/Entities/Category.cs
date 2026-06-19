using System.ComponentModel.DataAnnotations;

namespace CMS.Data.Entities
{
    // Danh mục bài viết tin tức (vd: Cẩm nang bảo dưỡng, Đánh giá phụ tùng, Tin khuyến mãi)
    public class Category
    {
        [Key]
        public int Id { get; set; }

        [Required(ErrorMessage = "Tên danh mục không được để trống")]
        [StringLength(100)]
        public string Name { get; set; } = string.Empty;

        public string? Description { get; set; }

        // Quan hệ: Một danh mục có nhiều bài viết
        public virtual ICollection<Post>? Posts { get; set; }
    }
}
