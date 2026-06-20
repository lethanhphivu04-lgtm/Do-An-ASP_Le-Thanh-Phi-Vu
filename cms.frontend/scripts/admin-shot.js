// Chụp + kiểm tra Admin (đăng nhập + duyệt các trang CRUD, light + dark)
// Mục tiêu: xác nhận giao diện Tailwind đồng bộ, không lỗi console/HTTP.
const puppeteer = require('puppeteer');
const path = require('path');
const fs = require('fs');
const BE = 'http://localhost:5219';
const shotDir = path.join(__dirname, 'screenshots');
fs.mkdirSync(shotDir, { recursive: true });

// Các trang admin cần kiểm tra
const routes = [
    ['dashboard', '/Dashboard'],
    ['product', '/Product'],
    ['product-create', '/Product/Create'],
    ['categoryproduct', '/CategoryProduct'],
    ['order', '/Order'],
    ['customer', '/Customer'],
    ['post', '/Post'],
    ['post-create', '/Post/Create'],
    ['category', '/Category'],
    ['user', '/User'],
    ['appointment', '/Appointment'],
    ['vehicle', '/Vehicle'],
    ['vehicle-create', '/Vehicle/Create'],
    ['vehicle-manageparts', '/Vehicle/ManageParts/1'],
];

(async () => {
    const browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox'] });
    const page = await browser.newPage();
    await page.setViewport({ width: 1366, height: 900 });

    // Đăng nhập admin
    await page.goto(BE + '/Account/Login', { waitUntil: 'networkidle2' });
    await page.type('input[name="Username"]', 'admin');
    await page.type('input[name="Password"]', 'Admin@123');
    await Promise.all([
        page.click('button[type="submit"]'),
        page.waitForNavigation({ waitUntil: 'networkidle2' }),
    ]);

    let totalErrors = 0;
    for (const theme of ['light', 'dark']) {
        await page.evaluate((t) => localStorage.setItem('ac-dark', t === 'dark' ? '1' : '0'), theme);
        for (const [name, route] of routes) {
            const errors = [];
            const failed = [];
            const onConsole = (m) => { if (m.type() === 'error') errors.push(m.text()); };
            const onPageErr = (e) => errors.push('PAGEERROR: ' + e.message);
            const onResp = (r) => { if (r.status() >= 400 && !/\/uploads\//.test(r.url())) failed.push(`${r.status()} ${r.url()}`); };
            page.on('console', onConsole);
            page.on('pageerror', onPageErr);
            page.on('response', onResp);

            try {
                await page.goto(BE + route, { waitUntil: 'networkidle2', timeout: 30000 });
                await new Promise((r) => setTimeout(r, 800));
            } catch (e) { errors.push('NAV: ' + e.message); }

            // Chụp một số trang tiêu biểu để làm minh chứng
            if (['dashboard', 'product', 'vehicle-manageparts', 'post-create'].includes(name)) {
                await page.screenshot({ path: path.join(shotDir, `admin-${name}-${theme}.png`), fullPage: true });
            }

            page.off('console', onConsole);
            page.off('pageerror', onPageErr);
            page.off('response', onResp);

            const n = errors.length + failed.length;
            totalErrors += n;
            const status = n === 0 ? 'PASS' : 'FAIL';
            console.log(`[${status}] ${theme.padEnd(5)} ${name.padEnd(20)} err=${errors.length} failed=${failed.length}`);
            if (errors.length) console.log('   ', errors.slice(0, 2).join(' | '));
            if (failed.length) console.log('   ', failed.slice(0, 2).join(' | '));
        }
    }

    console.log(`\n==> TONG loi admin = ${totalErrors}`);
    await browser.close();
    process.exit(totalErrors === 0 ? 0 : 1);
})();
