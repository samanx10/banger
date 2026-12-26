"use client";
import { track } from "./analytics";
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
  Play,
} from "lucide-react";
import dynamic from "next/dynamic";
import Pitch from "./pitch";
import { CopyButton } from "./setup";
import type { Entry } from "./catalog";
import Workflow, { example } from "./workflow";
import Footer from "./footer";
import { ThemeToggle } from "./theme";
import { find, Snippet, useBodies, type Hit } from "./find";

const Article = dynamic(() => import("./markdown"));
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
    "Setup guides, troubleshooting, a glossary and the design standards your agent follows.",
  ],
};
type Group = keyof typeof sections;

const repo = "https://github.com/samanx10/banger";
const groups = Object.keys(sections) as Group[];
const start = "quick-start";
function QuickStart({ tool }: { tool: string }) {
  const [mode, set] = useState(tool);
  return (
    <>
      <h2>Quick start</h2>
      <p>
        Install the kit once. Your agent reads the design instructions when you
        ask it to build UI. It asks once per session: Lean for fewer tokens and
        code checks, or Verified for browser review. It then opens only the kit
        files needed for your task.
      </p>
      <h3>1. Choose a kit</h3>
      <select
        aria-label="Kit"
        value={mode}
        onChange={(e) => {
          set(e.target.value);
          track("kit_selected", { kit: e.target.value });
        }}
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
        Includes seventeen skills, five roles, project templates, references and
        guides.{" "}
        {mode === "strict"
          ? "Includes executable hooks that can block actions or stop a session from finishing. Review the kit’s .ui-hooks folder and tool settings before enabling. Requires Node.js and Git."
          : "No automatic hooks. Run reviews manually."}
      </p>
      <a className="primary" download href={"/kits/" + mode + ".zip"}>
        <Download size={18} />
        Download ZIP
      </a>
      <h3>2. Add it to your project</h3>
      <p>
        Extract the ZIP into a temporary folder. Show hidden files, then copy
        the contents into your project root alongside your source. Merge the
        included instruction and settings files with your own to preserve your
        rules.
      </p>
      <pre>
        {
          ".agents/skills/banger-ui/\n  SKILL.md\n  skills/\n  templates/\n  design-intel/\n  ui-system-docs/"
        }
      </pre>
      <h3>3. Start a fresh session</h3>
      <p>
        Open your project and ask for what you want in your own words. If your
        tool skips project instructions, point it to
        .agents/skills/banger-ui/SKILL.md.
      </p>
      <blockquote>{example}</blockquote>
      <CopyButton label="Copy example" value={example} />
      <p>
        Browser checks and external integrations need separate setup. See guide
        03 in Docs for prerequisites. Check commands against your tool version
        before running them.
      </p>
    </>
  );
}
function Reader({ item, entries }: { item: Entry; entries: Entry[] }) {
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
              The kit installs this skill at{" "}
              <code>.agents/skills/banger-ui/skills/{item.id}.md</code>, along
              with the five roles and the <code>/banger</code> commands.{" "}
              <a href="/auto/">Install the kit</a> to use it with its companion
              skills and templates.
            </p>
          )}
          <div className="tools">
            <CopyButton
              value={source}
              label={skill ? "Copy skill" : "Copy Markdown"}
            />
            <a href={"/library/" + item.slug + "/"}>Full page</a>
            <a download={item.id + ".md"} href={url}>
              <Download size={18} /> Download
            </a>
          </div>
          <Article source={source} entry={item} entries={entries} />
        </>
      )}
    </>
  );
}
export default function Library({
  entries,
  children,
  transcript,
}: {
  entries: Entry[];
  children: React.ReactNode;
  transcript: string;
}) {
  const [compact, setCompact] = useState(false);
  const [stars, setStars] = useState<number | null>(null);
  useEffect(() => {
    const sync = () => setCompact(window.scrollY > 0);
    sync();
    window.addEventListener("scroll", sync, { passive: true });
    return () => window.removeEventListener("scroll", sync);
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    fetch("https://api.github.com/repos/samanx10/banger", {
      signal: controller.signal,
    })
      .then((response) => {
        if (!response.ok) throw new Error("Could not load GitHub stars");
        return response.json();
      })
      .then((data: { stargazers_count?: number }) => {
        if (typeof data.stargazers_count === "number") {
          setStars(data.stargazers_count);
        }
      })
      .catch(() => {});
    return () => controller.abort();
  }, []);
  const [menu, setMenu] = useState(false);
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
      if (match)
        track("resource_opened", { slug: match.slug, group: match.group });
      if (hash === start) track("quick_start_opened");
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
  const { bodies, warm } = useBodies();
  const term = query.trim().toLowerCase();
  const visible: Hit[] = term
    ? find(entries, term, bodies)
    : entries.filter((e) => e.group === group).map((entry) => ({ entry }));
  return (
    <>
      <main>
        <a className="skip" href="#walkthrough">
          Skip to content
        </a>
        <section className="hero">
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
              <a href="#walkthrough">Setup guide</a>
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
              <ThemeToggle />
              <a
                className="github"
                aria-label={
                  stars === null
                    ? "GitHub repository"
                    : `GitHub repository, ${stars} stars`
                }
                href={repo}
              >
                <svg
                  viewBox="0 0 16 16"
                  width="22"
                  height="22"
                  fill="currentColor"
                >
                  <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38v-1.49c-2.23.48-2.7-1.07-2.7-1.07-.36-.92-.89-1.17-.89-1.17-.73-.5.05-.49.05-.49.81.06 1.23.83 1.23.83.72 1.22 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.65-.89-3.65-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.01.08-2.12 0 0 .67-.22 2.2.82A7.7 7.7 0 018 3.74c.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.11.16 1.92.08 2.12.51.56.82 1.28.82 2.15 0 3.07-1.87 3.75-3.66 3.95.29.25.54.74.54 1.49v2.31c0 .21.15.46.55.38A8 8 0 008 0Z" />
                </svg>
                {stars !== null && <span>{stars.toLocaleString()}</span>}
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
          <Pitch />
          <a className="read" href="#walkthrough">
            <Play size={15} /> Watch setup · 45s
          </a>
        </section>
        <section id="walkthrough" aria-labelledby="guide-heading">
          <h2 id="guide-heading">
            From one request to <em>a finished page.</em>
          </h2>
          <video
            aria-label="How Banger guides your coding agent"
            onPlay={(e) => {
              if (e.currentTarget.currentTime < 1) track("demo_started");
            }}
            onEnded={() => track("demo_completed")}
            controls
            playsInline
            preload="metadata"
            width="1280"
            height="720"
            poster="/setup.jpg"
            src="/setup.mp4"
          >
            <track
              kind="captions"
              src="/setup.vtt"
              srcLang="en"
              label="English"
              default
            />
            <a href="/setup.mp4">Download the walkthrough</a>
          </video>
          <details className="transcript">
            <summary>Read the walkthrough transcript</summary>
            <p>{transcript}</p>
          </details>
          <div className="cta">
            <a className="primary" href="/auto/">
              Open Auto mode <ArrowUpRight size={17} />
            </a>
            <a href="#quick-start" onClick={() => setTool("standard")}>
              Manual setup <ArrowRight size={16} />
            </a>
          </div>
        </section>
        <Workflow />
        <div className="agents" aria-label="Supported tools">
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
            <p>
              Your agent picks the skills.{" "}
              <a href="/library/">Browse the full library ↗</a>
            </p>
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
                onFocus={warm}
                onChange={(e) => {
                  warm();
                  if (!query && e.target.value) track("library_search_started");
                  search(e.target.value);
                }}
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
              {term && !bodies ? (
                "Searching the full text…"
              ) : (
                <>
                  No matches.{" "}
                  <button onClick={() => search("")}>Clear search</button>
                </>
              )}
            </div>
          )}
          <div className={"grid " + (list ? "list" : "")}>
            {visible.map(({ entry, snippet, term: word }, i) => (
              <a
                className="card"
                key={entry.id}
                href={"/library/" + entry.slug + "/"}
                onClick={(event) => {
                  if (
                    event.button !== 0 ||
                    event.metaKey ||
                    event.ctrlKey ||
                    event.altKey ||
                    event.shiftKey
                  )
                    return;
                  event.preventDefault();
                  location.hash = entry.id;
                }}
              >
                <span className="index">{String(i + 1).padStart(2, "0")}</span>
                <span className="info">
                  <strong>
                    {entry.title}
                    <ArrowUpRight />
                  </strong>
                  <span className="desc">
                    {term ? entry.group + " · " : ""}
                    {entry.description}
                    {snippet && <Snippet text={snippet} term={word} />}
                  </span>
                </span>
              </a>
            ))}
          </div>
        </section>
        {children}
      </main>
      <Footer />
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
            <Reader item={item} entries={entries} key={id} />
          ) : null}
        </div>
      </dialog>
    </>
  );
}
