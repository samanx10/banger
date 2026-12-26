import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { unzipSync } from "fflate";
import ts from "typescript";
import { KIT, lf } from "./assets.mjs";

const skill = "motion-design";
const guides = [
  "23_INTERFACE_MOTION.md",
  "24_ANIMATED_GRAPHICS.md",
  "25_MOTION_RENDERING.md",
  "26_AFFECTUI.md",
  "27_TWO_JS.md",
  "28_REMOTION_TIMING.md",
];
const resources = new Map([
  [skill, "skills/motion-design.md"],
  ...guides.map((file) => [
    "guide-" + file.slice(0, 2),
    "ui-system-docs/" + file,
  ]),
]);
const read = (path) => lf(readFileSync(path, "utf8"));
const search = JSON.parse(read("out/search-index.json"));
const index = JSON.parse(read("out/content/index.json"));
const pages = new Map();
for (const slug of readdirSync("out/library")) {
  if (slug.startsWith("__next") || slug.includes(".")) continue;
  const html = read("out/library/" + slug + "/index.html");
  const id = html.match(/href="\/content\/([^"]+)\.md"/)?.[1];
  if (resources.has(id)) pages.set(id, { slug, html });
}

const scratch = mkdtempSync(join(tmpdir(), "banger-motion-"));
try {
  const project = join(scratch, "project");
  mkdirSync(project);
  execFileSync(process.execPath, [resolve(".cli/banger.mjs")], {
    cwd: project,
    env: {
      ...process.env,
      HOME: scratch,
      USERPROFILE: scratch,
      CODEX_HOME: join(scratch, ".codex"),
      PATH: "",
      BANGER_NO_UPDATE_CHECK: "1",
    },
  });
  const installed = join(project, KIT);
  const pack = unzipSync(readFileSync("out/kits/standard.zip"));
  assert.match(read(join(installed, "INDEX.md")), /skills\/motion-design\.md/);
  for (const [id, path] of resources) {
    const source =
      id === skill
        ? "agent-kit/.agents/skills/motion-design/SKILL.md"
        : path.replace("ui-system-docs/", "docs/");
    const content = read(source);
    for (const root of [
      installed,
      "skills/banger-ui",
      "plugins/banger-ui/skills/banger-ui",
    ]) {
      assert.equal(read(join(root, path)), content, root + "/" + path);
    }
    assert.equal(Buffer.from(pack[KIT + path]).toString(), content, path);
    assert.equal(
      read("out/content/" + id + ".md"),
      content.replaceAll("\u2014", "-"),
      id,
    );
    assert.equal(
      index.find((entry) => entry.id === id)?.group,
      id === skill ? "Skills" : "Docs",
      id,
    );
    assert.ok(pages.has(id), "Missing library page for " + id);
    assert.ok(
      search[pages.get(id).slug]?.length > 100,
      "Missing search body for " + id,
    );
  }

  assert.equal(pages.get(skill).slug, skill);
  for (const [from, to] of [
    [skill, "guide-23"],
    [skill, "guide-24"],
    [skill, "guide-25"],
    [skill, "guide-26"],
    ["guide-24", "guide-27"],
    ["guide-25", "guide-28"],
  ]) {
    assert.ok(
      pages
        .get(from)
        .html.includes('href="/library/' + pages.get(to).slug + '/"'),
      "Missing site link from " + from + " to " + to,
    );
  }

  // Each library needs a working example or wiring in its guide, not only a mention.
  for (const [id, marker] of [
    ["guide-23", 'from "motion/react"'],
    ["guide-23", 'from "animejs"'],
    ["guide-23", "createjs.Tween"],
    ["guide-24", 'from "lottie-web"'],
    ["guide-24", 'from "two.js"'],
    ["guide-24", 'from "konva"'],
    ["guide-24", "<lume-scene>"],
    ["guide-25", "from 'remotion'"],
    ["guide-25", "from '@motion-canvas/2d'"],
    ["guide-25", "from manim import"],
    ["guide-25", "from 'gifenc'"],
    ["guide-26", "thinking-loader"],
    ["guide-28", "from 'remotion'"],
  ]) {
    const slug = pages.get(id).slug;
    assert.ok(
      read(join(installed, resources.get(id))).includes(marker),
      "Missing example in " + id + ": " + marker,
    );
    assert.ok(search[slug], "Missing search body for " + id);
  }

  const loaders = { js: "js", jsx: "jsx", ts: "ts", tsx: "tsx" };
  for (const path of resources.values()) {
    const file = join(installed, path);
    const text = read(file);
    for (const [, lang, code] of text.matchAll(
      /^```(\w+).*\n([\s\S]*?)^```/gm,
    )) {
      if (!loaders[lang]) continue;
      const { diagnostics } = ts.transpileModule(code, {
        fileName: "snippet." + loaders[lang],
        reportDiagnostics: true,
        compilerOptions: { jsx: ts.JsxEmit.Preserve, allowJs: true },
      });
      assert.deepEqual(
        diagnostics.map((d) => d.messageText),
        [],
        "Syntax error in " + path + ":\n" + code,
      );
    }
    const prose = text.replace(/^```[\s\S]*?^```/gm, "");
    for (const [, link] of prose.matchAll(/\]\(([^)\s#]+)[^)]*\)/g)) {
      if (/^[a-z]+:/.test(link)) continue;
      assert.ok(
        existsSync(join(dirname(file), link)),
        "Broken link in " + path + ": " + link,
      );
    }
  }
} finally {
  rmSync(scratch, { recursive: true, force: true });
}
console.log(
  "Verified motion routing, six guides, library search and packaged copies.",
);
