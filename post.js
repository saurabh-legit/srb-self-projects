const { chromium } = require("playwright");
const fs = require("fs");

function readPostInput() {
  const inputPath = "./data/post.json";

  if (!fs.existsSync(inputPath)) {
    throw new Error(`Input file not found: ${inputPath}`);
  }

  const raw = fs.readFileSync(inputPath, "utf8");
  const parsed = JSON.parse(raw);

  if (!parsed.text || parsed.text.trim().length === 0) {
    throw new Error("Post text is empty.");
  }

  return {
    text: parsed.text.trim(),
    dryRun: String(parsed.dryRun).toLowerCase() === "true"
  };
}

async function publishToLinkedIn(postText, dryRun = true) {
  const context = await chromium.launchPersistentContext("./linkedin-session", {
    channel: "chrome",
    headless: false,
    viewport: { width: 1600, height: 1000 }
  });

  const page = await context.newPage();

  console.log("Opening LinkedIn...");

  await page.goto("https://www.linkedin.com/feed/", {
    waitUntil: "domcontentloaded",
    timeout: 30000
  });

  await page.waitForTimeout(4000);

  console.log("Waiting for Start a post...");

  const startPost = page.getByText("Start a post").first();

  await startPost.waitFor({
    state: "visible",
    timeout: 20000
  });

  await startPost.click();

  console.log("Clicked Start a post.");

  await page.waitForTimeout(3000);

  console.log("Waiting for editor...");

  const editor = page.locator('[role="textbox"][contenteditable="true"]').first();

  await editor.waitFor({
    state: "visible",
    timeout: 20000
  });

  await editor.click();

  console.log("Inserting post text...");
  await page.keyboard.insertText(postText);

  console.log("Text inserted.");
  console.log("Looking for enabled Post button inside composer...");

  const dialog = page.locator('[role="dialog"]').last();

  const postButton = dialog
    .locator("button.share-actions__primary-action:not([disabled])")
    .first();

  await postButton.waitFor({
    state: "visible",
    timeout: 30000
  });

  const isDisabled = await postButton.isDisabled();

  console.log("Post button disabled:", isDisabled);

  if (isDisabled) {
    throw new Error("Post button is disabled. LinkedIn has not accepted the post text.");
  }

  await postButton.scrollIntoViewIfNeeded();

  if (dryRun) {
    console.log("DRY_RUN is true. Not publishing.");
    console.log("Ready to post. Review the browser.");
    await page.waitForTimeout(600000);
    return;
  }

  console.log("Clicking enabled Post button...");

  await postButton.click();

  console.log("Post clicked. Waiting for composer to close...");

  await page.waitForSelector('[role="dialog"]', {
    state: "detached",
    timeout: 45000
  });

  console.log("Composer closed. Post submitted successfully.");

  await page.waitForTimeout(10000);
  await context.close();

  console.log("Post published.");
}

(async () => {
  try {
    const input = readPostInput();

    console.log("Publish request loaded.");
    console.log(`Dry run: ${input.dryRun}`);
    console.log(`Text length: ${input.text.length}`);

    await publishToLinkedIn(input.text, input.dryRun);
  } catch (error) {
    console.error("LinkedIn posting failed.");
    console.error(error.message);
    process.exit(1);
  }
})();