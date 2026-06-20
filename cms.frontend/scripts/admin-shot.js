// Chụp Admin Dashboard (đăng nhập + light + dark) để kiểm tra giao diện Tailwind
const puppeteer = require('puppeteer');
const path = require('path');
const fs = require('fs');
const BE = 'http://localhost:5219';
const shotDir = path.join(__dirname, 'screenshots');
fs.mkdirSync(shotDir, { recursive: true });

(async () => {
    const browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox'] });
    const page = await browser.newPage();
    await page.setViewport({ width: 1366, height: 900 });
    const errors = [];
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('pageerror', (e) => errors.push('PAGEERROR: ' + e.message));

    // Đăng nhập admin
    await page.goto(BE + '/Account/Login', { waitUntil: 'networkidle2' });
    await page.type('input[name="Username"]', 'admin');
    await page.type('input[name="Password"]', 'Admin@123');
    await Promise.all([
        page.click('button[type="submit"]'),
        page.waitForNavigation({ waitUntil: 'networkidle2' }),
    ]);
    await new Promise((r) => setTimeout(r, 1500)); // chờ Chart.js vẽ
    await page.screenshot({ path: path.join(shotDir, 'admin-dashboard-light.png'), fullPage: true });

    // Bật dark mode (nút có icon mặt trăng/mặt trời, ở header)
    await page.evaluate(() => {
        localStorage.setItem('ac-dark', '1');
    });
    await page.reload({ waitUntil: 'networkidle2' });
    await new Promise((r) => setTimeout(r, 1500));
    await page.screenshot({ path: path.join(shotDir, 'admin-dashboard-dark.png'), fullPage: true });

    console.log('Admin console errors:', errors.length);
    if (errors.length) console.log(errors.slice(0, 5).join('\n'));
    await browser.close();
})();
