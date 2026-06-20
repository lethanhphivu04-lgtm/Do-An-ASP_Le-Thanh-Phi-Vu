using System.Net;
using System.Net.Mail;

namespace CMS.Backend.Services
{
    // Cấu hình email đọc từ appsettings.json -> mục "EmailSettings"
    public class EmailSettings
    {
        public bool Enabled { get; set; } = false;       // false = chế độ demo (lưu email ra file)
        public string Host { get; set; } = "smtp.gmail.com";
        public int Port { get; set; } = 587;
        public string User { get; set; } = "";
        public string Password { get; set; } = "";       // App Password của Gmail
        public string FromName { get; set; } = "AutoCare";
        public string FromEmail { get; set; } = "no-reply@autocare.vn";
    }

    public interface IEmailService
    {
        Task SendAsync(string toEmail, string subject, string htmlBody);
    }

    public class EmailService : IEmailService
    {
        private readonly EmailSettings _settings;
        private readonly IWebHostEnvironment _env;
        private readonly ILogger<EmailService> _logger;

        public EmailService(IConfiguration config, IWebHostEnvironment env, ILogger<EmailService> logger)
        {
            _settings = config.GetSection("EmailSettings").Get<EmailSettings>() ?? new EmailSettings();
            _env = env;
            _logger = logger;
        }

        public async Task SendAsync(string toEmail, string subject, string htmlBody)
        {
            // Có cấu hình SMTP thật -> gửi qua SMTP
            if (_settings.Enabled && !string.IsNullOrWhiteSpace(_settings.User))
            {
                try
                {
                    using var msg = new MailMessage();
                    msg.From = new MailAddress(_settings.FromEmail, _settings.FromName);
                    msg.To.Add(toEmail);
                    msg.Subject = subject;
                    msg.Body = htmlBody;
                    msg.IsBodyHtml = true;

                    using var client = new SmtpClient(_settings.Host, _settings.Port)
                    {
                        EnableSsl = true,
                        Credentials = new NetworkCredential(_settings.User, _settings.Password)
                    };
                    await client.SendMailAsync(msg);
                    _logger.LogInformation("Đã gửi email tới {Email}: {Subject}", toEmail, subject);
                    return;
                }
                catch (Exception ex)
                {
                    _logger.LogError(ex, "Gửi email SMTP thất bại, chuyển sang lưu file.");
                }
            }

            // Chế độ demo: lưu email thành file HTML để xem được nội dung (không cần SMTP)
            var dir = Path.Combine(_env.WebRootPath, "sent-emails");
            Directory.CreateDirectory(dir);
            var file = Path.Combine(dir, $"{DateTime.Now:yyyyMMdd-HHmmss}-{Guid.NewGuid():N}.html");
            var content = $"<!-- To: {toEmail} | Subject: {subject} | {DateTime.Now} -->\n" +
                          $"<h3>To: {WebUtility.HtmlEncode(toEmail)}</h3><h4>{WebUtility.HtmlEncode(subject)}</h4><hr/>{htmlBody}";
            await File.WriteAllTextAsync(file, content);
            _logger.LogInformation("[DEMO EMAIL] Đã lưu email gửi {Email} tại {File}", toEmail, file);
        }
    }
}
