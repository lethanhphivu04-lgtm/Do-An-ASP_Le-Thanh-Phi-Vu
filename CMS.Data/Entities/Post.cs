using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace CMS.Data.Entities
{
    // Bài viết tin tức / cẩm nang chăm sóc xe
    public class Post
    {
        [Key]
        public int Id { get; set; }

        [Required(ErrorMessage = "Tiêu đề không được để trống")]
        [StringLength(250)]
        public string Title { get; set; } = string.Empty;

        // Đoạn tóm tắt (sapo) hiển thị ở trang chi tiết
        public string? Summary { get; set; }

        // Nội dung chi tiết - lưu chuỗi HTML thô sinh ra từ CKEditor
        public string? Content { get; set; }

        // Hình ảnh đại diện (đường dẫn vật lý lưu trong wwwroot)
        public string? ImageUrl { get; set; }

        public DateTime CreatedDate { get; set; } = DateTime.Now;

        // Khóa ngoại liên kết tới Category
        public int CategoryId { get; set; }

        [ForeignKey("CategoryId")]
        public virtual Category? Category { get; set; }
    }
}
