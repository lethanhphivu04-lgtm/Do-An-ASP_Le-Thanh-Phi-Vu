using CMS.Backend.Data;
using CMS.Data;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

// Đăng ký ngữ cảnh CSDL EF Core (SQL Server) - đọc chuỗi kết nối từ appsettings.json
builder.Services.AddDbContext<ApplicationDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

// Xác thực bằng Cookie cho trang quản trị (Admin/Editor đăng nhập)
builder.Services.AddAuthentication(CookieAuthenticationDefaults.AuthenticationScheme)
    .AddCookie(options =>
    {
        options.LoginPath = "/Account/Login";          // Chưa đăng nhập -> chuyển tới trang login
        options.AccessDeniedPath = "/Account/AccessDenied"; // Sai quyền -> trang từ chối truy cập
        options.ExpireTimeSpan = TimeSpan.FromHours(8);
    });

// Dịch vụ lưu ảnh tải lên (dùng chung cho upload ảnh sản phẩm, bài viết...)
builder.Services.AddScoped<CMS.Backend.Helpers.IFileUploadService, CMS.Backend.Helpers.FileUploadService>();

// Add services to the container.
builder.Services.AddControllersWithViews();

var app = builder.Build();

// Áp dụng migration & nạp dữ liệu mẫu khi khởi động (chỉ chèn khi bảng còn trống)
using (var scope = app.Services.CreateScope())
{
    var context = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
    DbInitializer.Seed(context);
}

// Configure the HTTP request pipeline.
if (!app.Environment.IsDevelopment())
{
    app.UseExceptionHandler("/Home/Error");
    // The default HSTS value is 30 days. You may want to change this for production scenarios, see https://aka.ms/aspnetcore-hsts.
    app.UseHsts();
}

app.UseHttpsRedirection();
app.UseRouting();

app.UseAuthentication(); // Xác nhận "Anh là ai?" (đọc cookie)
app.UseAuthorization();  // Xác nhận "Anh được làm gì?" (kiểm tra quyền)

app.MapStaticAssets();

app.MapControllerRoute(
    name: "default",
    pattern: "{controller=Home}/{action=Index}/{id?}")
    .WithStaticAssets();


app.Run();
