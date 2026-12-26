import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";

const root = "agent-kit/design-intel/references";
const read = path => readFileSync(root + "/" + path, "utf8").replaceAll("\r\n", "\n");
const index = read("INDEX.md");
const taxonomy = read("TAXONOMY.md");
const categories = taxonomy.split("## Primary category")[1].split("\n")[1].split(" · ");
const tags = new Set();
for (const [, family, values] of taxonomy.matchAll(/^- \*\*(\w+):\*\* (.+)$/gm)) {
  for (const value of values.split(" · ")) tags.add(family + ":" + value);
}

const SECTIONS = ["What it is", "Why it works", "Measurable traits", "Transferable principles", "Do NOT copy", "Good for", "Not good for"];
const today = new Date().toISOString().slice(0, 10);

const files = readdirSync(root + "/cards");
assert.ok(files.length, "No reference cards");
const ids = new Set();
for (const file of files) {
  const card = read("cards/" + file);
  const header = card.match(/^---\n([\s\S]+?)\n---\n/)?.[1];
  assert.ok(header, file + " needs front matter");
  const entries = header.split("\n").map(line => line.split(/: (.*)/, 2));
  assert.equal(new Set(entries.map(([key]) => key)).size, entries.length, file + " repeats a front matter key");
  const fields = Object.fromEntries(entries);
  const { id, title, primary, quality, source, url } = fields;
  assert.match(id, /^seed-\d{3}$/, file);
  assert.ok(file.startsWith(id + "-") && file.endsWith(".md"), file);
  assert.ok(!ids.has(id), "Duplicate " + id);
  ids.add(id);
  assert.ok(title && source, file + " needs title and source");
  const original = source.startsWith("Original pattern study");
  if (!original) assert.match(url ?? "", /^https:\/\/\S+$/, file + " needs the URL of its source");
  assert.ok(categories.includes(primary), file + " has an unknown category");
  assert.match(quality, /^(7|8|9|10)$/, file);
  assert.match(fields.tags, /^\[.+\]$/, file);
  const cardTags = fields.tags.slice(1, -1).split(", ");
  for (const tag of cardTags) assert.ok(tags.has(tag), file + " has unknown tag " + tag);
  const row = index.split("\n").find(line => line.startsWith("| " + id + " |"));
  assert.ok(row?.includes("cards/" + file + " | " + title + " | " + primary + " | " + cardTags.join(" ") + " | " + quality + " |"), file + " needs a matching index row");

  const sections = new Map(card.split(/^## /m).slice(1).map(part => {
    const [heading, ...body] = part.split("\n");
    return [heading, body.join("\n").trim()];
  }));
  const section = name => {
    const heading = [...sections.keys()].find(key => key === name || key.startsWith(name + " ("));
    assert.ok(heading && sections.get(heading), file + " needs a filled " + name + " section");
    return { heading, body: sections.get(heading) };
  };
  for (const name of SECTIONS) section(name);
  const principles = section("Why it works").body.match(/^\d+\. (?:\S+ +){3,}\S+/gm);
  assert.ok(principles?.length >= 3, file + " needs three principles");

  // Numbers are only allowed when the card says where they came from.
  const traits = section("Measurable traits");
  const measured = traits.body.match(/^Measured (\d{4}-\d{2}-\d{2})\b/);
  if (measured) {
    const date = measured[1];
    assert.ok(new Date(date).toJSON()?.startsWith(date) && date <= today, file + " has an invalid capture date");
    assert.match(traits.body, /https:\/\/\S+/, file + " needs the measured page URL");
    assert.match(card, /^```text\n[\s\S]+?^```$/m, file + " needs a text diagram of what was measured");
  } else if (original) {
    assert.ok(traits.heading.includes("(prototype targets)"), file + " must label its numbers as prototype targets");
  } else {
    assert.match(traits.body, /^Not (measured|a product)\b/, file + " has traits without a dated capture");
    assert.doesNotMatch(traits.body, /\d\s*(px|ms|rem|pt|%)/i, file + " quotes values it says were not measured");
  }
  assert.doesNotMatch(card, /!\[|<\s*(?:img|picture|svg|video|source|iframe|object|embed)\b|^captures:/im, file + " must use original text diagrams");
}
assert.equal(index.match(/^\| seed-/gm)?.length, files.length, "Stale index rows");
console.log("Verified " + files.length + " reference cards");
