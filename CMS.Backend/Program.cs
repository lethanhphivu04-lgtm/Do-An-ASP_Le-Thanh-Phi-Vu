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

// Dịch vụ gửi email (SMTP nếu cấu hình, ngược lại lưu file demo)
builder.Services.AddScoped<CMS.Backend.Services.IEmailService, CMS.Backend.Services.EmailService>();

// CORS: cho phép ứng dụng ReactJS (chạy cổng khác) gọi Web API
const string ReactCorsPolicy = "AllowReactApp";
builder.Services.AddCors(options =>
{
    options.AddPolicy(ReactCorsPolicy, policy =>
    {
        policy.WithOrigins("http://localhost:3000", "https://localhost:3000") // cổng mặc định Create React App
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});

// Add services to the container.
builder.Services.AddControllersWithViews()
    // Bỏ qua vòng lặp tham chiếu của navigation property khi serialize JSON (vd Order -> Customer -> Orders...)
    .AddJsonOptions(o => o.JsonSerializerOptions.ReferenceHandler = System.Text.Json.Serialization.ReferenceHandler.IgnoreCycles);

// Swagger / OpenAPI: tài liệu hóa & test Web API
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new Microsoft.OpenApi.Models.OpenApiInfo { Title = "AutoCare API", Version = "v1" });
});

var app = builder.Build();

// Áp dụng migration & nạp dữ liệu mẫu khi khởi động (chỉ chèn khi bảng còn trống)
using (var scope = app.Services.CreateScope())
{
    var context = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
    DbInitializer.Seed(context);
}

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    // Swagger UI chỉ bật ở môi trường phát triển
    app.UseSwagger();
    app.UseSwaggerUI(c => c.SwaggerEndpoint("/swagger/v1/swagger.json", "AutoCare API v1"));
}
else
{
    app.UseExceptionHandler("/Home/Error");
    // The default HSTS value is 30 days. You may want to change this for production scenarios, see https://aka.ms/aspnetcore-hsts.
    app.UseHsts();
}

app.UseHttpsRedirection();
app.UseRouting();

app.UseCors(ReactCorsPolicy);   // Mở CORS cho ReactJS (đặt sau UseRouting, trước Auth)

app.UseAuthentication(); // Xác nhận "Anh là ai?" (đọc cookie)
app.UseAuthorization();  // Xác nhận "Anh được làm gì?" (kiểm tra quyền)

app.MapStaticAssets();

// Cấu trúc lai: vừa ánh xạ Web API (api/[controller]) vừa giữ định tuyến Web MVC cũ
app.MapControllers();

app.MapControllerRoute(
    name: "default",
    pattern: "{controller=Home}/{action=Index}/{id?}")
    .WithStaticAssets();


app.Run();
