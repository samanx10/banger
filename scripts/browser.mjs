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
      await page.setViewportSize({ width, height: width === 375 ? 812 : 1058 });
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
  const header = page.locator(".hero header");
  const expanded = await header.boundingBox();
  const checkBareHeader = async () => {
    await header.evaluate((el) =>
      Promise.all(el.getAnimations().map((a) => a.finished)),
    );
    assert.deepEqual(
      await header.evaluate((el) => {
        const style = getComputedStyle(el);
        return [style.backgroundColor, style.backdropFilter, style.boxShadow];
      }),
      ["rgba(0, 0, 0, 0)", "none", "none"],
    );
  };
  await checkBareHeader();
  const scroll = (top) =>
    page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), top);
  await scroll(1);
  await page.locator(".hero header.compact").waitFor();
  await header.evaluate((el) =>
    Promise.all(el.getAnimations().map((a) => a.finished)),
  );
  const compact = await header.boundingBox();
  assert.ok(
    compact.width < expanded.width &&
      compact.height < expanded.height &&
      compact.y >= 0,
  );
  await scroll(0);
  await page.locator(".hero header.compact").waitFor({ state: "detached" });
  await checkBareHeader();
  await page.getByLabel("Switch to moonlight").click();
  await page.waitForLoadState("networkidle");
  if (process.env.SHOTS)
    await page.screenshot({ path: process.env.SHOTS + "night.png" });
  await page.getByLabel("Switch to daylight").click();
  await page.setViewportSize({ width: 375, height: 812 });
  await page.getByLabel("Menu", { exact: true }).click();
  await page.getByRole("navigation").getByText("Docs").click();
  await page
    .getByRole("link", { name: /Master Intelligence Report/ })
    .waitFor();
  await page
    .getByRole("heading", { name: /Same request/ })
    .last()
    .scrollIntoViewIfNeeded();
  if (process.env.SHOTS)
    await page
      .locator("#process")
      .screenshot({ path: process.env.SHOTS + "process.png" });
  await page.setViewportSize({ width: 1487, height: 1058 });
  await page.getByText("Watch setup · 45s").click();
  const guide = page.locator("#walkthrough video");
  await guide.scrollIntoViewIfNeeded();
  assert.equal(await guide.evaluate((video) => video.controls), true);
  assert.equal(
    await page
      .getByRole("link", { name: "Open Auto mode" })
      .getAttribute("href"),
    "/auto/",
  );
  await page.getByText("Manual setup", { exact: true }).click();
  await page.getByLabel("Kit", { exact: true }).waitFor();
  await page.keyboard.press("Escape");
  await page.getByText("Quick start").click();
  await page.getByLabel("Kit", { exact: true }).selectOption("codex");
  assert.equal(
    await page.getByText("Download ZIP").getAttribute("href"),
    "/kits/codex.zip",
  );
  await page.keyboard.press("Escape");
  await page.getByRole("searchbox").fill("taste engine");
  await page.locator('a[href="/library/taste-engine/"]').click();
  await page.getByText("Copy skill").click();
  assert.match(
    await page.evaluate(() => navigator.clipboard.readText()),
    /name: taste-engine/,
  );
  await page.keyboard.press("Escape");
  const command = "npx github:samanx10/banger#cli-v3";
  await page.getByText(command, { exact: true }).click();
  assert.equal(
    await page.evaluate(() => navigator.clipboard.readText()),
    command,
  );
  await page.getByText("Copy agent prompt").click();
  assert.match(
    await page.evaluate(() => navigator.clipboard.readText()),
    /npx github:samanx10\/banger#cli-v3 --preview/,
  );
  const scope = page.getByRole("group", { name: "Install location" });
  await scope.getByText("This device").click();
  await page.getByText(command + " --global", { exact: true }).click();
  assert.equal(
    await page.evaluate(() => navigator.clipboard.readText()),
    command + " --global",
  );
  await page.getByText("Copy agent prompt").click();
  assert.ok(
    (await page.evaluate(() => navigator.clipboard.readText())).includes(
      command + " --global --preview",
    ),
  );
  await scope.getByText("Project", { exact: true }).click();
  await page.getByText("Claude Code", { exact: true }).click();
  assert.equal(
    await page.getByLabel("Kit", { exact: true }).inputValue(),
    "claude",
  );
  await page.keyboard.press("Escape");
  await page.getByText("Without Banger", { exact: true }).click();
  await page.locator(".basic").waitFor();
  await page.getByText("With Banger", { exact: true }).click();
  await page.locator(".retreat").waitFor();
  await page.getByText("Copy request").click();
  assert.equal(
    await page.evaluate(() => navigator.clipboard.readText()),
    "Build a landing page for my writing retreat.",
  );
  await page.getByRole("link", { name: "Open Auto mode" }).click();
  await page.getByText("Copy setup prompt").waitFor();
  await check();
  await page.getByText("This device").click();
  await page.getByText("Where does it install?").click();
  await page.getByText("Copy verification command").click();
  assert.equal(
    await page.evaluate(() => navigator.clipboard.readText()),
    command + " --global --check",
  );
  await check();
  await page.getByText("Copy install command").click();
  assert.equal(
    await page.evaluate(() => navigator.clipboard.readText()),
    command + " --global",
  );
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
