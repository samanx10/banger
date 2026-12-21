"use client";
import { track } from "../analytics";
import { useState } from "react";
import { ArrowLeft, Download } from "lucide-react";
import { example } from "../workflow";
import { CopyButton, installCommand, setupPrompt } from "../setup";
import Footer from "../footer";
import { ThemeToggle } from "../theme";

export default function Auto() {
  const [scope, set] = useState("Project");
  const machine = scope === "This device",
    git = scope === "GitHub repo";
  const cmd = installCommand + (machine ? " --global" : "");
  const prompt = setupPrompt(cmd);
  const displayCommand = (
    <>
      {installCommand}
      {machine && (
        <>
          {" "}
          <span>--global</span>
        </>
      )}
    </>
  );
  return (
    <main className="auto">
      <header>
        <a className="brand" href="/">
          Banger
        </a>
        <div className="actions">
          <ThemeToggle />
          <a className="row" href="/">
            <ArrowLeft size={18} /> Home
          </a>
        </div>
      </header>
      <div className="intro">
        <h1>Auto mode</h1>
        <p>
          Install once, then ask for UI in your own words. Your coding agent
          uses Banger’s skills to make the design decisions.
        </p>
      </div>
      <div className="setup">
        <section>
          <h2>Where should it work?</h2>
          <div className="choices">
            {["Project", "GitHub repo", "This device"].map((v) => (
              <button
                key={v}
                aria-pressed={scope === v}
                onClick={() => {
                  set(v);
                  track("setup_scope_selected", { scope: v });
                }}
              >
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
          <pre>{displayCommand}</pre>
          <CopyButton
            label="Copy install command"
            value={cmd}
            method="command"
            scope={scope}
          />
          <p>
            Run once in your terminal with Node.js 22+. Confirm the
            package if prompted. Works on macOS, Windows and Linux.
          </p>
          <details>
            <summary>Where does it install?</summary>
            <p>
              All skills, templates and references live in{" "}
              <code>{machine ? "~/" : ""}.agents/skills/banger-ui/</code>. Short
              instructions point your tools there (add <code>--kit-only</code>{" "}
              to skip them). The five roles install where Claude Code, Codex and
              Gemini CLI look for agents (
              <code>{machine ? "~/" : ""}.claude/agents/</code>,{" "}
              <code>{machine ? "~/" : ""}.codex/agents/</code>,{" "}
              <code>{machine ? "~/" : ""}.gemini/agents/</code>), with the{" "}
              <code>/banger</code>, <code>/banger-quick</code>,{" "}
              <code>/banger-critique</code> and <code>/banger-retro</code>{" "}
              commands.
            </p>
            <p>Run this to check the installation without changing anything.</p>
            <pre>
              {installCommand} <span>doctor</span>
              {machine && (
                <>
                  {" "}
                  <span>--global</span>
                </>
              )}
            </pre>
            <CopyButton
              label="Copy verification command"
              value={installCommand + " doctor" + (machine ? " --global" : "")}
            />
          </details>
          <details>
            <summary>Preview changes or install offline</summary>
            <pre>
              {displayCommand} <span>--dry-run</span>
            </pre>
            <p>
              To skip npx, download the standalone installer. Run the following
              from the folder where you want to install, replacing the filename
              with the path to your download.
            </p>
            <a className="primary" href="/kits/banger.mjs" download>
              <Download size={16} />
              Download installer
            </a>
            <pre>
              node banger.mjs
              {machine && (
                <>
                  {" "}
                  <span>--global</span>
                </>
              )}
            </pre>
          </details>
        </section>
        <aside>
          <div className="field" />
          <section>
            <h2>Prefer to ask your agent?</h2>
            <p>
              Paste the setup prompt into your coding tool. Your agent can
              preview the changes and run the installer for you.
            </p>
            <CopyButton
              label="Copy setup prompt"
              value={prompt}
              method="agent_prompt"
              scope={scope}
            />
            <details>
              <summary>Read the prompt</summary>
              <blockquote>{prompt}</blockquote>
            </details>
          </section>
        </aside>
      </div>
      <section>
        <h2>Start building</h2>
        <p>
          Start a fresh session. Say “Use Banger” and describe the screen you
          want. Your agent asks once whether you want Lean mode for fewer tokens
          and code checks, or Verified mode with browser review. It then reads
          only the kit files needed for your task.
        </p>
        <blockquote>{example}</blockquote>
        <CopyButton label="Copy request" value={example} />
        <details>
          <summary>What if my agent skips Banger?</summary>
          <p>
            Automatic use depends on your tool loading project instructions. Ask
            it to read{" "}
            <code>{machine ? "~/" : ""}.agents/skills/banger-ui/SKILL.md</code>{" "}
            and follow the linked skills. Browser checks require browser access.
          </p>
        </details>
      </section>
      <Footer />
    </main>
  );
}
