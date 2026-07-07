const { chromium } = require('playwright');

(async () => {
  let context;

  try {
    context = await chromium.launchPersistentContext('./linkedin-session', {
      channel: 'chrome',
      headless: false,
      chromiumSandbox: true,
      viewport: { width: 1600, height: 1000 },
    });
  } catch (error) {
    if (String(error.message).includes('Opening in existing browser session')) {
      console.error('');
      console.error('Chrome is already using ./linkedin-session.');
      console.error('Close the Playwright Chrome window, then run `node login.js` again.');
      console.error('If no window is visible, quit the Chrome process that uses this folder.');
      console.error('');
      process.exit(1);
    }

    throw error;
  }

  const closeBrowser = async () => {
    if (context) {
      await context.close();
    }
  };

  process.once('SIGINT', async () => {
    await closeBrowser();
    process.exit(130);
  });

  const page = context.pages()[0] || await context.newPage();

  await page.goto('https://www.linkedin.com/feed/', { waitUntil: 'domcontentloaded' });

  if (page.url().includes('/feed')) {
    console.log('Already signed in. LinkedIn session is ready.');
    await closeBrowser();
    process.exit();
  }

  await page.goto('https://www.linkedin.com/login', { waitUntil: 'domcontentloaded' });

  console.log('');
  console.log('Log in to LinkedIn manually.');
  console.log('Use LinkedIn email/password if Google says this browser is not secure.');
  console.log('After you reach your LinkedIn feed, come back here and press ENTER.');
  console.log('');

  process.stdin.resume();

  process.stdin.once('data', async () => {
    await page.goto('https://www.linkedin.com/feed/', { waitUntil: 'domcontentloaded' });

    if (!page.url().includes('/feed')) {
      console.error('LinkedIn still does not look signed in. Keep the browser open and finish login first.');
      return;
    }

    await closeBrowser();
    console.log('LinkedIn session saved successfully.');
    process.exit();
  });
})();
