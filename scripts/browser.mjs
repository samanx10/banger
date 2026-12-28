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
  await context.route(
    "https://api.github.com/repos/samanx10/banger",
    (route) => route.fulfill({ json: { stargazers_count: 123 } }),
  );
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
  await page.getByRole("link", { name: /Master UI Workflow/ }).waitFor();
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
  const command = "npx banger-ui@3.2.2";
  await page.getByText(command, { exact: true }).click();
  assert.equal(
    await page.evaluate(() => navigator.clipboard.readText()),
    command,
  );
  await page.getByText("Copy agent prompt").click();
  assert.match(
    await page.evaluate(() => navigator.clipboard.readText()),
    /npx banger-ui@3\.2\.2 --dry-run/,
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
      command + " --global --dry-run",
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
    command + " doctor --global",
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
  await page.getByRole("link", { name: "Feedback", exact: true }).click();
  await page.getByRole("heading", { name: "Send feedback" }).waitFor();
  assert.equal(new URL(page.url()).hash, "#feedback");
  const issue = page.getByRole("link", { name: /Share feedback/ });
  assert.equal(
    await issue.getAttribute("href"),
    "https://github.com/samanx10/banger/issues/new?template=feedback.yml",
  );
  await check();

  await page.getByRole("link", { name: "Library", exact: true }).click();
  const saved = page.getByRole("button", { name: /^Saved/ });
  await saved.click();
  await page.getByRole("heading", { name: "No saved pages" }).waitFor();
  await page.getByRole("button", { name: "Browse the library" }).click();
  const resource = page.locator('a[href="/library/taste-engine/"]');
  await resource.click();
  const bookmark = page.getByRole("button", { name: /^(Save|Saved)$/ });
  await bookmark.click();
  await page
    .getByRole("button", { name: /^(Save|Saved)$/, pressed: true })
    .waitFor();
  await check();

  await page.locator('nav[aria-label="Breadcrumb"] a').first().click();
  await page.getByRole("button", { name: "Saved (1)" }).click();
  await page.getByRole("heading", { name: "Saved pages" }).waitFor();
  await page.getByRole("searchbox").fill("zzz-no-saved-page");
  await page.getByRole("button", { name: "show all saved pages" }).click();
  await page.getByRole("heading", { name: "Saved pages" }).waitFor();
  await page.getByRole("searchbox").fill("taste engine");
  await resource.click();
  await page.goBack();
  await page
    .getByRole("button", { name: "Saved (1)", pressed: true })
    .waitFor();
  await resource.click();
  await page
    .getByRole("button", { name: /^(Save|Saved)$/, pressed: true })
    .waitFor();
  await bookmark.click();
  await page
    .getByRole("button", { name: /^(Save|Saved)$/, pressed: false })
    .waitFor();
  await page.reload();
  await page
    .getByRole("button", { name: /^(Save|Saved)$/, pressed: false })
    .waitFor();
  await page.evaluate(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException("Storage unavailable");
    };
  });
  await bookmark.click();
  await page
    .getByRole("alert")
    .filter({ hasText: /Could not save changes/ })
    .waitFor();
  assert.equal(await bookmark.getAttribute("aria-pressed"), "false");

  const origin = new URL(page.url()).origin;
  // Assistants are stubbed: the test must not send anything to them.
  const opened = [];
  await context.route(/^https:\/\/(claude\.ai|chatgpt\.com)\//, (route) => {
    opened.push(route.request().url());
    return route.fulfill({ body: "stub" });
  });
  await page.goto(origin + "/library/prompt-product-understanding/");
  const idea = page.getByRole("textbox", { name: "Your idea" });
  await idea.fill("A tide table & diary = 100% offline?");
  await page.getByRole("button", { name: "Copy prompt" }).click();
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  assert.ok(copied.includes("Turn A tide table & diary = 100% offline? into"));
  assert.ok(!copied.includes("{{"));
  assert.deepEqual(opened, []);
  for (const [name, start] of [
    ["Claude", "https://claude.ai/new?q="],
    ["ChatGPT", "https://chatgpt.com/?q="],
  ]) {
    const popup = context.waitForEvent("page");
    await page.getByRole("button", { name: "Open in " + name }).press("Enter");
    await (await popup).close();
    assert.ok(opened.at(-1).startsWith(start));
    assert.equal(new URL(opened.at(-1)).searchParams.get("q"), copied);
  }
  await idea.fill("x".repeat(9000));
  await page.getByRole("button", { name: "Open in Claude" }).click();
  await page.getByRole("alert").filter({ hasText: "too long" }).waitFor();
  assert.equal(opened.length, 2);
  await idea.fill("");
  await check();

  await page.goto(origin + "/showcase/");
  assert.equal(await page.locator("iframe").count(), 0);
  const shots = page.locator("figure img");
  assert.equal(await shots.count(), 24);
  for (const shot of await shots.all()) {
    await shot.scrollIntoViewIfNeeded();
    await shot.evaluate((img) => img.decode());
  }
  await check();
  assert.deepEqual(errors, []);
  console.log("Browser checks passed");
} finally {
  await browser.close();
}
