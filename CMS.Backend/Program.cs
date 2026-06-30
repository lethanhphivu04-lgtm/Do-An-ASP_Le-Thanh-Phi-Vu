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

// Bộ nhớ đệm trong RAM: lưu tạm mã OTP đăng ký (tự hết hạn, không cần bảng CSDL)
builder.Services.AddMemoryCache();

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
    c.SwaggerDoc("v1", new Microsoft.OpenApi.Models.OpenApiInfo
    {
        Title = "AutoCare API",
        Version = "v1",
        Description = "Web API phục vụ ứng dụng ReactJS AutoCare: sản phẩm/phụ tùng, danh mục, bài viết, "
                    + "khách hàng (đăng ký/đăng nhập/social), đơn hàng, đặt lịch gara theo khung giờ, "
                    + "tra cứu xe ↔ phụ tùng tương thích và \"Xe của tôi\".",
        Contact = new Microsoft.OpenApi.Models.OpenApiContact { Name = "AutoCare - Đồ án ASP.NET" }
    });

    // Nạp mô tả từ XML doc comments (///) để Swagger UI hiển thị summary cho từng endpoint
    var xmlFile = $"{System.Reflection.Assembly.GetExecutingAssembly().GetName().Name}.xml";
    var xmlPath = Path.Combine(AppContext.BaseDirectory, xmlFile);
    if (File.Exists(xmlPath)) c.IncludeXmlComments(xmlPath, includeControllerXmlComments: true);
});

var app = builder.Build();

// Áp dụng migration & nạp dữ liệu mẫu khi khởi động (chỉ chèn khi bảng còn trống)
using (var scope = app.Services.CreateScope())
{
    var context = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
    DbInitializer.Seed(context);
}

// Configure the HTTP request pipeline.
// Swagger UI luôn bật (kể cả Production) để dễ demo / chấm điểm. Truy cập tại /swagger
app.UseSwagger();
app.UseSwaggerUI(c =>
{
    c.SwaggerEndpoint("/swagger/v1/swagger.json", "AutoCare API v1");
    c.DocumentTitle = "AutoCare API · Swagger UI";
});

if (!app.Environment.IsDevelopment())
{
    app.UseExceptionHandler("/Home/Error");
    // The default HSTS value is 30 days. You may want to change this for production scenarios, see https://aka.ms/aspnetcore-hsts.
    app.UseHsts();
}

// KHÔNG ép chuyển HTTPS ở môi trường dev: ReactJS gọi qua HTTP (http://localhost:5219)
// để khỏi cần cài chứng chỉ dev. Nếu bật dòng này, request HTTP bị 307 sang HTTPS và
// mất header CORS -> trình duyệt chặn -> "Đăng ký/Đăng nhập thất bại".
if (!app.Environment.IsDevelopment())
{
    app.UseHttpsRedirection();
}
app.UseRouting();

// Phục vụ file tĩnh trong wwwroot (ảnh upload tại /uploads/...). Cần thiết để
// ảnh sản phẩm/dòng xe/bài viết thêm sau lúc build hiển thị được (MapStaticAssets
// chỉ phục vụ file có sẵn lúc build).
app.UseStaticFiles();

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
