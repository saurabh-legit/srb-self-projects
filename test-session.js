const { chromium } = require('playwright');

(async () => {
  const context = await chromium.launchPersistentContext('./linkedin-session', {
    channel: 'chrome',
    headless: false
  });

  const page = context.pages()[0] || await context.newPage();

  await page.goto('https://www.linkedin.com/feed/', {
    waitUntil: 'domcontentloaded'
  });

  console.log(await page.title());

  // Keep the browser open for inspection
})();