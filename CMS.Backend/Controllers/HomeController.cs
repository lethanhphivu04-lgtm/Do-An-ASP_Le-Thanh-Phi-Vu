using System.Diagnostics;
using Microsoft.AspNetCore.Mvc;
using CMS.Backend.Models;

namespace CMS.Backend.Controllers;

public class HomeController : Controller
{
    private readonly ILogger<HomeController> _logger;

    public HomeController(ILogger<HomeController> logger)
    {
        _logger = logger;
    }

    public IActionResult Index()
    {
        // Trang gốc điều hướng vào khu quản trị (DashboardController có [Authorize]
        // nên sẽ tự chuyển sang trang Login nếu chưa đăng nhập)
        return RedirectToAction("Index", "Dashboard");
    }

    public IActionResult Privacy()
    {
        return View();
    }

    [ResponseCache(Duration = 0, Location = ResponseCacheLocation.None, NoStore = true)]
    public IActionResult Error()
    {
        return View(new ErrorViewModel { RequestId = Activity.Current?.Id ?? HttpContext.TraceIdentifier });
    }
}
