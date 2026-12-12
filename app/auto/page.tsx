"use client";
import { useEffect, useState } from "react";
import { ArrowLeft, Download } from "lucide-react";
import { CopyButton } from "../library";
import { Art } from "../art";
export default function Auto() {
  const [scope, set] = useState("Project"),
    [os, choose] = useState("macOS"),
    [url, source] = useState("");
  useEffect(() => {
    source(location.origin + "/kits/banger.mjs");
    choose(
      navigator.userAgent.includes("Windows")
        ? "Windows"
        : navigator.userAgent.includes("Linux")
          ? "Linux"
          : "macOS",
    );
  }, []);
  const machine = scope === "This device",
    git = scope === "GitHub repo";
  const cmd =
    "node " +
    (os === "Windows"
      ? '"$HOME\\Downloads\\banger.mjs"'
      : '"$HOME/Downloads/banger.mjs"') +
    (machine ? " --global" : "");
  const prompt = `Set up Banger UI for ${machine ? "my user account on this device" : git ? "this local clone of my GitHub repo" : "this project"} on ${os}. Download ${url} to a temporary file named banger.mjs. Inspect the script before running it. Check Node.js 22+ and existing project instructions. Run node <temporary-file>${machine ? " --global" : ""} from ${machine ? "my home folder" : "the project root"} to preview. Preserve all existing settings and check for conflicts, unexpected changes, or symlinks. If safe, repeat with --apply. Do not enable hooks, install external services, commit, or push. Verify the installed ui-director skill, templates and instruction paths, and tell me if I need to restart or adjust tool permissions. For UI tasks, make design choices based on my product, use the appropriate Banger workflow, and check the result in a browser.`;
  return (
    <main className="auto">
      <header>
        <a className="brand" href="/">
          Banger
        </a>
        <a className="row" href="/">
          <ArrowLeft size={18} /> Library
        </a>
      </header>
      <div className="intro">
        <h1>Auto mode</h1>
        <p>
          Describe what you want to build. Let your coding agent choose the
          layout, typography and interaction details.
        </p>
      </div>
      <div className="setup">
        <section>
          <h2>Where should it work?</h2>
          <div className="choices">
            {["Project", "GitHub repo", "This device"].map((v) => (
              <button key={v} aria-pressed={scope === v} onClick={() => set(v)}>
                {v}
              </button>
            ))}
          </div>
          <p>
            {machine
              ? "Add shared skills and instructions to your home folder for future projects. Repeat on each device. Project rules can take precedence."
              : git
                ? "Open a local clone first. After installation, review the diff and commit the kit with your project. Pull it on other devices to share the same setup."
                : "Open your project folder. Instructions and skills stay there for future sessions. Other projects are unchanged."}
          </p>
          <label>
            Operating system{" "}
            <select value={os} onChange={(e) => choose(e.target.value)}>
              {["macOS", "Windows", "Linux"].map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </label>
          <h2>Tell your agent</h2>
          <p>Paste this into your coding tool with the target folder open.</p>
          <blockquote>{prompt}</blockquote>
          <CopyButton label="Copy setup prompt" value={prompt} />
        </section>
        <aside>
          <Art index={0} />
          <section>
            <h2>Install it yourself</h2>
            <p>
              Use Node.js 22 or newer. Save the installer to Downloads and
              inspect it first.
            </p>
            <a className="primary" href="/kits/banger.mjs" download>
              <Download />
              Download installer
            </a>
            <p>
              Open {os === "Windows" ? "PowerShell" : "Terminal"} in{" "}
              {machine ? "your home directory" : "the project root"}. Preview
              the changes first.
            </p>
            <pre>{cmd}</pre>
            <CopyButton label="Copy preview" value={cmd} />
            <p>To create files and append instructions, run</p>
            <pre>{cmd} --apply</pre>
            <CopyButton label="Copy install" value={cmd + " --apply"} />
          </section>
        </aside>
      </div>
      <section>
        <h2>Check your setup</h2>
        <p>
          Start a new session and ask “Where is the ui-director skill? Use it to
          plan a mobile invoice screen.” If your tool doesn’t discover skills,
          point it to{" "}
          <code>
            {machine ? "~/.banger/" : ""}.agents/skills/ui-director/SKILL.md
          </code>
          . The installer includes the library’s skills, role files, guides,
          templates and references. Browser tools, MCP servers, hooks and
          account sync are separate. Tool support varies.
        </p>
      </section>
    </main>
  );
}
