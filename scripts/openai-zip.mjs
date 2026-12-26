// Builds the upload for the OpenAI plugin directory. It accepts skills only and
// rejects hooks, so commands become skills and the hook scripts stay out.
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { zipSync } from "fflate";

const root = resolve(import.meta.dirname, "..");
const plugin = join(root, "plugins/banger-ui");
const files = {};

function addTree(folder) {
  for (const entry of readdirSync(join(plugin, folder), { withFileTypes: true })) {
    const path = folder + "/" + entry.name;
    if (entry.name === ".ui-hooks") continue;
    if (entry.isDirectory()) addTree(path);
    else files[path] = readFileSync(join(plugin, path));
  }
}

addTree("skills");
addTree("assets");
for (const file of ["plugin.json", "README.md", "LICENSE"])
  files[file] = readFileSync(join(plugin, file));

// The main skill already covers the plain `banger` command.
for (const name of ["banger-critique", "banger-quick", "banger-retro"]) {
  const source = readFileSync(join(plugin, "commands", name + ".md"), "utf8");
  const [, header, body] = source.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  const summary = header.match(/^description: (.+)$/m)[1];
  files[`skills/${name}/SKILL.md`] = Buffer.from(
    `---\nname: ${name}\ndescription: ${JSON.stringify(summary)}\n---\n` +
      body
        .replaceAll("$ARGUMENTS", "Use the user's request as the subject.")
        .replace(
          /Read `\.agents\/skills\/banger-ui\/SKILL\.md` in this project, or `~\/\.agents\/skills\/banger-ui\/SKILL\.md` for a global install\./,
          "Read `../banger-ui/SKILL.md`.",
        )
        .replace(
          "The Banger kit is the installed `banger-ui` skill directory containing `SKILL.md`.",
          "The Banger kit is `../banger-ui/`.",
        ),
  );
}

const out = join(root, "dist");
mkdirSync(out, { recursive: true });
const { version } = JSON.parse(files["plugin.json"]);
const target = join(out, `banger-ui-openai-${version}.zip`);
writeFileSync(target, zipSync(files));
console.log(`${target} (${Object.keys(files).length} files)`);
