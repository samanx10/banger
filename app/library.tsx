"use client";
import { useState, useEffect, useRef } from "react";
import {
  Download,
  LayoutGrid,
  List,
  Search,
  ArrowUpRight,
  X,
  ArrowRight,
  Menu,
  Moon,
  Sun,
  ArrowDown,
} from "lucide-react";
import Markdown from "react-markdown";
import gfm from "remark-gfm";
import { CopyButton, setupPrompt } from "./setup";
import Workflow from "./workflow";

const sections = {
  Skills: [
    "UI skills",
    "Give your coding agent a workflow for designing, building, and reviewing interfaces.",
  ],
  Workflows: [
    "Workflows",
    "Use a single prompt or fill in a project template with your team.",
  ],
  References: [
    "References",
    "Explore the design decisions behind familiar products and where they work best.",
  ],
  Docs: [
    "Docs",
    "Read the original research, setup guides, and design standards.",
  ],
};
type Group = keyof typeof sections;
type Entry = { id: string; title: string; description: string; group: Group };
const repo = "https://github.com/samanx10/ui-lab";
const groups = Object.keys(sections) as Group[];
const start = "quick-start";
function QuickStart({ tool }: { tool: string }) {
  const [mode, set] = useState(tool);
  const prompt =
    "Use the ui-director skill. I’m building an invoicing app for freelancers. Help them see overdue invoices on a phone. Inspect the project first, use the existing design system where possible, and verify the result in a browser.";
  return (
    <>
      <h2>Quick start</h2>
      <p>
        For a single task, open a workflow and copy the prompt into your chat.
        For ongoing projects, install a kit.
      </p>
      <h3>1. Choose a kit</h3>
      <select
        aria-label="Kit"
        value={mode}
        onChange={(e) => set(e.target.value)}
      >
        {Object.entries({
          standard: "All tools",
          codex: "Codex",
          claude: "Claude Code",
          gemini: "Gemini CLI",
          grok: "Grok Build",
          strict: "All tools with hooks",
        }).map(([id, name]) => (
          <option value={id} key={id}>
            {name}
          </option>
        ))}
      </select>
      <p>
        Includes ten skills, five roles, project templates, references and
        guides.{" "}
        {mode === "strict"
          ? "Includes executable hooks that can block actions or stop a session from finishing. Review .ui-hooks and tool settings before enabling. Requires Node.js and Git."
          : "No automatic hooks. Run reviews manually."}
      </p>
      <a className="primary" download href={"/kits/" + mode + ".zip"}>
        <Download size={18} />
        Download ZIP
      </a>
      <h3>2. Add it to your project</h3>
      <p>
        Extract the ZIP into a temporary folder. Show hidden files, then copy
        the contents into your project root alongside your source. Merge
        existing instruction and settings files by hand to preserve your rules.
      </p>
      <pre>
        {mode === "claude" || mode === "grok"
          ? ".claude/skills/"
          : ".agents/skills/"}
        ui-director/SKILL.md{"\n"}AGENTS.md{"\n"}templates/{"\n"}design-intel/
        {"\n"}ui-system-docs/
      </pre>
      <h3>3. Start a fresh session</h3>
      <p>
        Open the project in your coding tool. Ask it to read AGENTS.md and list
        the available skills. If discovery is unavailable, point it to the skill
        file above. Adapt this example to your product.
      </p>
      <blockquote>{prompt}</blockquote>
      <CopyButton label="Copy example" value={prompt} />
      <p>
        Browser checks and external integrations need separate setup. See guide
        03 in Docs for prerequisites. Check commands against your tool version
        before running them.
      </p>
    </>
  );
}
function Reader({ item }: { item: Entry }) {
  const [source, set] = useState("");
  const [failed, fail] = useState(false);
  const url = "/content/" + item.id + ".md";
  useEffect(() => {
    const controller = new AbortController();
    fetch(url, { signal: controller.signal })
      .then((r) => {
        if (!r.ok) throw Error();
        return r.text();
      })
      .then(set)
      .catch(() => {
        if (!controller.signal.aborted) fail(true);
      });
    return () => controller.abort();
  }, [url]);
  const skill = item.group === "Skills";
  return (
    <>
      <h2>{item.title}</h2>
      {failed ? (
        <p>
          Could not load this item. <a href={url}>Open source</a>
        </p>
      ) : !source ? (
        <p>Loading…</p>
      ) : (
        <>
          {skill && (
            <p>
              Save as <code>.agents/skills/{item.id}/SKILL.md</code> or{" "}
              <code>.claude/skills/{item.id}/SKILL.md</code>. For shared
              templates, companion skills and guides,{" "}
              <a href="#quick-start">install the kit</a>.
            </p>
          )}
          <div className="tools">
            <CopyButton
              value={source}
              label={skill ? "Copy skill" : "Copy Markdown"}
            />
            <a download={skill ? "SKILL.md" : item.id + ".md"} href={url}>
              <Download size={18} /> Download
            </a>
          </div>
          <article>
            <Markdown
              remarkPlugins={[gfm]}
              components={{
                a: ({ href, children }) => (
                  <a
                    href={
                      href?.startsWith("http")
                        ? href
                        : repo + "/blob/main/docs/" + href
                    }
                  >
                    {children}
                  </a>
                ),
              }}
            >
              {source
                .replace(/^---\n[\s\S]*?\n---\n/, "")
                .replace(/^# .*\n/, "")}
            </Markdown>
          </article>
        </>
      )}
    </>
  );
}
export default function Library({ entries }: { entries: Entry[] }) {
  const [compact, setCompact] = useState(false);
  useEffect(() => {
    const sync = () => setCompact(window.scrollY > 48);
    sync();
    window.addEventListener("scroll", sync, { passive: true });
    return () => window.removeEventListener("scroll", sync);
  }, []);
  const [menu, setMenu] = useState(false);
  const [night, setNight] = useState(false);
  const [tool, setTool] = useState("standard");
  const [group, change] = useState<Group>("Skills"),
    [query, search] = useState(""),
    [list, toggle] = useState(false),
    [id, select] = useState("");
  const input = useRef<HTMLInputElement>(null),
    dialog = useRef<HTMLDialogElement>(null);
  const item = entries.find((x) => x.id === id);
  useEffect(() => {
    function route() {
      const hash = location.hash.slice(1);
      const match = entries.find((x) => x.id === hash);
      const tab = groups.find((g) => g.toLowerCase() === hash);
      if (tab) document.getElementById("system")?.scrollIntoView();
      if (tab || !hash) {
        change(tab || "Skills");
        search("");
      }
      if (match && !input.current?.value) change(match.group);
      select(match || hash === start ? hash : "");
    }
    function shortcut(e: KeyboardEvent) {
      if (
        e.key === "/" &&
        !dialog.current?.open &&
        document.activeElement !== input.current
      ) {
        e.preventDefault();
        input.current?.focus();
      }
    }
    route();
    window.addEventListener("hashchange", route);
    window.addEventListener("keydown", shortcut);
    return () => {
      window.removeEventListener("hashchange", route);
      window.removeEventListener("keydown", shortcut);
    };
  }, [entries]);
  useEffect(() => {
    if (id) {
      dialog.current?.showModal();
      dialog.current?.scrollTo(0, 0);
    } else dialog.current?.close();
  }, [id]);
  function close() {
    history.replaceState(null, "", "#" + group.toLowerCase());
    select("");
  }
  const term = query.trim().toLowerCase();
  const visible = entries.filter((e) =>
    term
      ? [e.title, e.description, e.id, e.group]
          .join(" ")
          .toLowerCase()
          .includes(term)
      : e.group === group,
  );
  return (
    <>
      <main>
        <section className={night ? "hero night" : "hero"}>
          <header
            className={compact ? "compact" : undefined}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget)) setMenu(false);
            }}
            onKeyDown={(e) => {
              if (e.key === "Escape") setMenu(false);
            }}
          >
            <a href="/" className="brand">
              Banger
            </a>
            <nav
              id="navigation"
              className={menu ? "open" : ""}
              onClick={() => setMenu(false)}
            >
              <a href="#announcement">Announcement</a>
              <a href="#process">How it works</a>
              <a href="#system">System</a>
              <a
                href="#docs"
                onClick={() => {
                  change("Docs");
                  search("");
                  document.getElementById("system")?.scrollIntoView();
                }}
              >
                Docs
              </a>
            </nav>
            <div className="actions">
              <button
                className="light"
                onClick={() => setNight(!night)}
                aria-label={
                  night ? "Switch to daylight" : "Switch to moonlight"
                }
              >
                {night ? <Sun size={20} /> : <Moon size={19} />}
              </button>
              <a className="github" aria-label="GitHub repository" href={repo}>
                <svg
                  viewBox="0 0 16 16"
                  width="22"
                  height="22"
                  fill="currentColor"
                >
                  <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38v-1.49c-2.23.48-2.7-1.07-2.7-1.07-.36-.92-.89-1.17-.89-1.17-.73-.5.05-.49.05-.49.81.06 1.23.83 1.23.83.72 1.22 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.65-.89-3.65-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.01.08-2.12 0 0 .67-.22 2.2.82A7.7 7.7 0 018 3.74c.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.11.16 1.92.08 2.12.51.56.82 1.28.82 2.15 0 3.07-1.87 3.75-3.66 3.95.29.25.54.74.54 1.49v2.31c0 .21.15.46.55.38A8 8 0 008 0Z" />
                </svg>
              </a>
              <a className="primary" href="/auto/">
                Get started <ArrowRight size={16} />
              </a>
              <button
                aria-label="Menu"
                className="mobile-menu"
                aria-expanded={menu}
                aria-controls="navigation"
                onClick={() => setMenu(!menu)}
              >
                {menu ? <X size={20} /> : <Menu size={20} />}
              </button>
            </div>
          </header>
          <div className="pitch">
            <h1>
              Install once.
              <br />
              <em>Stop worrying about UI.</em>
            </h1>
            <p>
              Banger gives your coding agent a design process for every build,
              from the first layout to the final visual check.
            </p>
            <div className="cta">
              <a className="primary" href="/auto/">
                Install Banger <ArrowUpRight size={17} />
              </a>
              <CopyButton
                label="Copy agent prompt"
                value={() =>
                  setupPrompt(
                    location.origin + "/kits/banger.mjs",
                    "the current operating system",
                  )
                }
              />
            </div>
          </div>
          <a className="read" href="#announcement">
            <ArrowDown size={15} /> Read the announcement
          </a>
        </section>
        <article id="announcement" className="story">
          <div className="dateline">
            <span>Introducing Banger</span>
            <time dateTime="2026-12-12">12 Dec 2026</time>
          </div>
          <h2>“Make it look better” is a hard way to build software.</h2>
          <p>
            You ask for an invoice screen. You get a dashboard with four charts,
            a welcome message and a row of totals. On your phone you still have
            to scroll to find out who owes you money.
          </p>
          <p>
            Today we’re releasing <strong>Banger</strong>, a set of design
            skills your coding agent can use across sessions. You describe the
            job. The agent figures out what belongs on the screen, builds it
            using your project’s conventions, then checks the result in a
            browser.
          </p>
          <p>
            Take that invoice. A freelancer checking a payment between calls
            needs a name, a balance and a way to mark it paid. Everything else
            can wait. Try it below.
          </p>
        </article>
        <Workflow />
        <div className="story">
          <h2>Take it to your next project.</h2>
          <p>
            The kit has ten skills and five roles. The director turns your
            request into a brief, the designer sets the visual rules and the
            builder writes the interface. A reviewer checks the design while a
            QA pass tests the actual interactions.
          </p>
          <p>
            Open <a href="/auto/">Auto mode</a> to install Banger in a project
            or on your device. If you work across machines, commit the project
            setup with your code. Your next session starts with the same
            instructions.
          </p>
          <p>
            Prefer to set it up by hand? Pick your tool for a downloadable kit.
            Other coding agents can read the Markdown files directly. Browser
            checks require browser access.
          </p>
        </div>
        <div className="agents" aria-label="Included adapters">
          {["Claude Code", "Codex", "Gemini CLI", "Grok Build"].map((name) => (
            <a
              key={name}
              href="#quick-start"
              onClick={() => setTool(name.split(" ")[0].toLowerCase())}
            >
              {name}
            </a>
          ))}
        </div>

        <section id="system">
          <div className="intro">
            <h2>Inside the system</h2>
            <p>Choose a skill, borrow a workflow or take the entire kit.</p>
            <div className="actions">
              <a href="#quick-start" onClick={() => setTool("standard")}>
                Quick start
              </a>
              <a className="primary" href="/kits/standard.zip" download>
                <Download size={16} /> Download kit
              </a>
            </div>
          </div>
          <div className="bar">
            <label className="search">
              <Search />
              <input
                ref={input}
                value={query}
                type="search"
                aria-label="Search library"
                placeholder="Search library"
                onChange={(e) => search(e.target.value)}
              />
              {!query && <kbd>/</kbd>}
            </label>
            <div className="tabs">
              {groups.map((g) => (
                <button
                  key={g}
                  className={!term && group === g ? "current" : ""}
                  aria-pressed={!term && group === g}
                  onClick={() => {
                    change(g);
                    search("");
                    location.hash = g.toLowerCase();
                  }}
                >
                  {g}
                </button>
              ))}
            </div>
            <div className="toggle">
              {[LayoutGrid, List].map((Icon, i) => (
                <button
                  key={i}
                  aria-label={i ? "List view" : "Grid view"}
                  aria-pressed={list === !!i}
                  onClick={() => toggle(!!i)}
                >
                  <Icon size={22} />
                </button>
              ))}
            </div>
          </div>
          {!visible.length && (
            <div className="empty">
              No matches.{" "}
              <button onClick={() => search("")}>Clear search</button>
            </div>
          )}
          <div className={"grid " + (list ? "list" : "")}>
            {visible.map((entry, i) => (
              <a className="card" key={entry.id} href={"#" + entry.id}>
                <span className="index">{String(i + 1).padStart(2, "0")}</span>
                <span className="info">
                  <strong>
                    {entry.title}
                    <ArrowUpRight />
                  </strong>
                  <span className="desc">
                    {term ? entry.group + " · " : ""}
                    {entry.description}
                  </span>
                </span>
              </a>
            ))}
          </div>
        </section>
      </main>
      <footer>
        <a className="brand" href="/">
          Banger
        </a>
        <a href={repo}>GitHub ↗</a>
        <a href="/auto/">Install Banger ↗</a>
      </footer>
      <dialog
        ref={dialog}
        aria-label={item?.title || "Quick start"}
        onCancel={close}
        onClick={(e) => {
          if (e.target === dialog.current) close();
        }}
      >
        <div className="sheet">
          <button className="close" aria-label="Close" onClick={close}>
            <X />
          </button>
          {id === start ? (
            <QuickStart tool={tool} />
          ) : item ? (
            <Reader item={item} key={id} />
          ) : null}
        </div>
      </dialog>
    </>
  );
}
