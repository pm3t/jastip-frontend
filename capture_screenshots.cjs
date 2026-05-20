const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');

const screenshotDir = path.join(__dirname, 'user_manual_images');
if (!fs.existsSync(screenshotDir)) {
  fs.mkdirSync(screenshotDir, { recursive: true });
}

(async () => {
  console.log('Launching browser...');
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 800 });

  try {
    // 1. Login Page
    console.log('Navigating to login page...');
    await page.goto('http://localhost:5173/login', { waitUntil: 'networkidle2' });
    await page.screenshot({ path: path.join(screenshotDir, 'login_page.png') });
    console.log('Saved login_page.png');

    // Perform Login
    console.log('Logging in...');
    await page.type('input[type="email"]', 'admin@jastip.com');
    await page.type('input[type="password"]', 'password123');
    await page.click('button[type="submit"]');
    
    // Wait for dashboard to load (SPA navigation)
    console.log('Waiting for Dashboard layout...');
    await page.waitForSelector('a[href="/dashboard"]', { timeout: 10000 });
    
    // Wait a little bit for transitions
    await new Promise(r => setTimeout(r, 2000));
    await page.screenshot({ path: path.join(screenshotDir, 'dashboard_page.png') });
    console.log('Saved dashboard_page.png');

    // 3. Orders Page
    console.log('Navigating to Orders...');
    await page.goto('http://localhost:5173/orders', { waitUntil: 'networkidle2' });
    await page.waitForSelector('table', { timeout: 10000 });
    await new Promise(r => setTimeout(r, 1000));
    await page.screenshot({ path: path.join(screenshotDir, 'orders_page.png') });
    console.log('Saved orders_page.png');

    // Get first order link and navigate to detail
    console.log('Navigating to Order Detail...');
    const firstOrderRow = await page.$('tbody tr');
    if (firstOrderRow) {
      await firstOrderRow.click();
      await page.waitForSelector('h3, h2', { timeout: 10000 }); // Wait for order detail title
      await new Promise(r => setTimeout(r, 1000));
      await page.screenshot({ path: path.join(screenshotDir, 'order_detail_page.png') });
      console.log('Saved order_detail_page.png');
    } else {
      console.log('No order row found for detail page');
    }

    // 4. Invoices Page
    console.log('Navigating to Invoices...');
    await page.goto('http://localhost:5173/invoices', { waitUntil: 'networkidle2' });
    await page.waitForSelector('table', { timeout: 10000 });
    await new Promise(r => setTimeout(r, 1000));
    await page.screenshot({ path: path.join(screenshotDir, 'invoices_page.png') });
    console.log('Saved invoices_page.png');

    // Get first invoice detail/print link and navigate
    console.log('Navigating to Invoice Print View...');
    const buttons = await page.$$('button');
    let printBtn = null;
    for (const btn of buttons) {
      const text = await page.evaluate(el => el.textContent, btn);
      if (text && text.includes('Lihat / Cetak')) {
        printBtn = btn;
        break;
      }
    }
    if (printBtn) {
      await printBtn.click();
      await new Promise(r => setTimeout(r, 2000)); // wait for print view layout
      await page.screenshot({ path: path.join(screenshotDir, 'invoice_print_page.png') });
      console.log('Saved invoice_print_page.png');
    } else {
      console.log('No print button found');
    }

    // 5. Customers Page
    console.log('Navigating to Customers...');
    await page.goto('http://localhost:5173/customers', { waitUntil: 'networkidle2' });
    await page.waitForSelector('table', { timeout: 10000 });
    await new Promise(r => setTimeout(r, 1000));
    await page.screenshot({ path: path.join(screenshotDir, 'customers_page.png') });
    console.log('Saved customers_page.png');

    // Click first customer detail
    console.log('Navigating to Customer Detail...');
    const customerDetailBtn = await page.$('tbody tr td button');
    if (customerDetailBtn) {
      await customerDetailBtn.click();
      await page.waitForSelector('h3', { timeout: 10000 }); // Wait for detail card
      await new Promise(r => setTimeout(r, 2000)); // wait for load
      await page.screenshot({ path: path.join(screenshotDir, 'customer_detail_page.png') });
      console.log('Saved customer_detail_page.png');
    } else {
      console.log('No customer detail button found');
    }

  } catch (error) {
    console.error('Error during screenshot capture:', error);
  } finally {
    await browser.close();
    console.log('Browser closed.');
  }
})();
