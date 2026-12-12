import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH,
});
try {
  const context = await browser.newContext({
    permissions: ["clipboard-read", "clipboard-write"],
  });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  page.setDefaultTimeout(4000);
  await page.goto(process.env.TEST_URL || "http://127.0.0.1:4617/");
  const check = async () => {
    for (const width of [320, 375, 768, 1280, 1440, 1920, 1487]) {
      await page.setViewportSize({ width, height: 1058 });
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        "overflow at " + width,
      );
      if (process.env.SHOTS && [375, 1487].includes(width))
        await page.screenshot({
          path:
            process.env.SHOTS +
            width +
            (page.url().includes("/auto") ? "auto" : "") +
            ".png",
        });
    }
    const results = await new AxeBuilder({ page }).analyze();
    console.log(
      results.violations.map((x) => [x.id, x.impact, x.nodes[0].target]),
    );
    assert.deepEqual(
      results.violations
        .filter((x) => ["serious", "critical"].includes(x.impact))
        .map((x) => x.id),
      [],
    );
  };
  await check();
  await page.getByText("Quick start").click();
  await page.getByLabel("Kit", { exact: true }).selectOption("codex");
  assert.equal(
    await page.getByText("Download ZIP").getAttribute("href"),
    "/kits/codex.zip",
  );
  await page.keyboard.press("Escape");
  await page.getByRole("searchbox").fill("taste engine");
  await page.locator('a[href="#taste-engine"]').click();
  await page.getByText("Copy skill").click();
  assert.match(
    await page.evaluate(() => navigator.clipboard.readText()),
    /name: taste-engine/,
  );
  await page.keyboard.press("Escape");
  await page.getByText("Components", { exact: true }).click();
  await page.locator('a[href="#switch-field"]').click();
  await page.getByRole("switch").click();
  assert.equal(
    await page.getByRole("switch").getAttribute("aria-checked"),
    "true",
  );
  await page.keyboard.press("Escape");
  await page.getByText("Auto mode").click();
  await page.getByText("Copy setup prompt").waitFor();
  await check();
  await page.getByText("This device").click();
  await page.getByText("Copy setup prompt").click();
  assert.match(
    await page.evaluate(() => navigator.clipboard.readText()),
    /--global/,
  );
  assert.deepEqual(errors, []);
  console.log("Browser checks passed");
} finally {
  await browser.close();
}
