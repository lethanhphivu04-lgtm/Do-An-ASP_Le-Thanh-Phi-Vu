/* Kiểm thử frontend bằng trình duyệt thật (Puppeteer):
   - Duyệt qua tất cả các route
   - Thu thập lỗi Console (F12), lỗi trang, và request thất bại
   - Chụp screenshot từng trang để làm minh chứng
   Chạy: node scripts/e2e-test.js  (cần backend :5219 và frontend :3000 đang chạy)
*/
const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');

const BASE = 'http://localhost:3000';
const shotDir = path.join(__dirname, 'screenshots');
fs.mkdirSync(shotDir, { recursive: true });

const routes = [
    ['home', '/'],
    ['shop', '/shop'],
    ['shop-filter', '/shop?categoryId=1'],
    ['product-detail', '/product/1'],
    ['blog', '/blog'],
    ['blog-detail', '/blog/1'],
    ['vehicle-lookup', '/lookup'],
    ['appointment', '/appointment'],
    ['cart', '/cart'],
    ['login', '/login'],
    ['register', '/register'],
    ['forgot-password', '/forgot-password'],
    ['checkout', '/checkout'],
];

(async () => {
    const browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox'] });
    let totalErrors = 0, totalImg404 = 0;

    for (const [name, route] of routes) {
        const page = await browser.newPage();
        await page.setViewport({ width: 1366, height: 900 });
        const consoleErrors = [];
        const failed = [];

        page.on('console', (msg) => { if (msg.type() === 'error') consoleErrors.push(msg.text()); });
        page.on('pageerror', (err) => consoleErrors.push('PAGEERROR: ' + err.message));
        page.on('requestfailed', (req) => failed.push(req.url()));
        page.on('response', (res) => { if (res.status() >= 400) failed.push(`${res.status()} ${res.url()}`); });

        try {
            await page.goto(BASE + route, { waitUntil: 'networkidle2', timeout: 30000 });
            await new Promise((r) => setTimeout(r, 1200));
        } catch (e) {
            consoleErrors.push('NAV ERROR: ' + e.message);
        }

        await page.screenshot({ path: path.join(shotDir, `${name}.png`), fullPage: true });

        // Phân loại: ảnh 404 (do seed chưa upload ảnh) tách khỏi lỗi thật
        const img404 = failed.filter((f) => /\/uploads\//.test(f) || /placehold/.test(f));
        const realErrors = consoleErrors.filter((e) => !/placehold|\/uploads\//.test(e));
        const realFailed = failed.filter((f) => !/\/uploads\//.test(f) && !/placehold/.test(f));

        totalErrors += realErrors.length + realFailed.length;
        totalImg404 += img404.length;

        const status = (realErrors.length + realFailed.length) === 0 ? 'PASS' : 'FAIL';
        console.log(`[${status}] ${name.padEnd(16)} consoleErr=${realErrors.length} failedReq=${realFailed.length} img404=${img404.length}`);
        if (realErrors.length) console.log('   console:', realErrors.slice(0, 3).join(' | '));
        if (realFailed.length) console.log('   failed :', realFailed.slice(0, 3).join(' | '));

        await page.close();
    }

    await browser.close();
    console.log(`\n==> TONG: loi that = ${totalErrors}, anh 404 (seed chua upload) = ${totalImg404}`);
    console.log(`Screenshots luu tai: ${shotDir}`);
    process.exit(totalErrors === 0 ? 0 : 1);
})();
