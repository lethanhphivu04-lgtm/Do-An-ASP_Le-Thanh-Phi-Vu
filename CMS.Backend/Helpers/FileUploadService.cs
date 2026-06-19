namespace CMS.Backend.Helpers
{
    // Dịch vụ lưu ảnh tải lên vào thư mục vật lý wwwroot/uploads/{folder}
    // và trả về đường dẫn tương đối để lưu xuống DB (vd: /uploads/products/abc.jpg)
    public interface IFileUploadService
    {
        Task<string?> SaveImageAsync(IFormFile? file, string folder);
    }

    public class FileUploadService : IFileUploadService
    {
        private readonly IWebHostEnvironment _env;
        private static readonly string[] AllowedExt = { ".jpg", ".jpeg", ".png", ".gif", ".webp" };

        public FileUploadService(IWebHostEnvironment env)
        {
            _env = env;
        }

        public async Task<string?> SaveImageAsync(IFormFile? file, string folder)
        {
            if (file == null || file.Length == 0) return null;

            var ext = Path.GetExtension(file.FileName).ToLowerInvariant();
            if (!AllowedExt.Contains(ext))
                throw new InvalidOperationException("Chỉ chấp nhận ảnh: jpg, jpeg, png, gif, webp.");

            var uploadDir = Path.Combine(_env.WebRootPath, "uploads", folder);
            Directory.CreateDirectory(uploadDir);

            // Tên file duy nhất tránh ghi đè
            var fileName = $"{Guid.NewGuid():N}{ext}";
            var fullPath = Path.Combine(uploadDir, fileName);

            using (var stream = new FileStream(fullPath, FileMode.Create))
            {
                await file.CopyToAsync(stream);
            }

            return $"/uploads/{folder}/{fileName}";
        }
    }
}
