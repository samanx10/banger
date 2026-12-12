"use client";
import { useEffect, useState } from "react";
import { ArrowLeft, Download } from "lucide-react";
import { example } from "../workflow";
import { CopyButton, setupPrompt } from "../setup";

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
  const prompt = setupPrompt(url, os, machine, git);
  return (
    <main className="auto">
      <header>
        <a className="brand" href="/">
          Banger
        </a>
        <a className="row" href="/">
          <ArrowLeft size={18} /> Home
        </a>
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
          <div className="field" />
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
        <h2>Start building</h2>
        <p>
          Open a fresh session in your project. Try this request or write your
          own.
        </p>
        <blockquote>{example}</blockquote>
        <CopyButton label="Copy request" value={example} />
        <details>
          <summary>What if my agent skips Banger?</summary>
          <p>
            Automatic use depends on your tool loading project instructions. Ask
            it to read{" "}
            <code>{machine ? "~/.banger/" : ".banger/"}AGENTS.md</code> and
            follow the linked skills. Browser checks require browser access.
          </p>
        </details>
      </section>
    </main>
  );
}
