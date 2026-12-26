"use client";
import { useEffect, useState } from "react";
import { Bookmark, Search } from "lucide-react";
import type { Entry } from "../catalog";
import { find, Snippet, useBodies, useQueryParam, type Hit } from "../find";
import { track } from "../analytics";

import { useBookmarks } from "./bookmarks";

const groups = ["Skills", "Workflows", "References", "Docs"] as const;

// Search and the saved filter live in the URL, so Back returns to the same view.
function setParam(name: string, value: string) {
  const url = new URL(location.href);
  if (value) url.searchParams.set(name, value);
  else url.searchParams.delete(name);
  history.replaceState(null, "", url);
}

function Card({
  entry,
  label,
  snippet,
  term,
}: {
  entry: Entry;
  label?: string;
  snippet?: string;
  term?: string;
}) {
  return (
    <a className="card" href={"/library/" + entry.slug + "/"}>
      <span className="info">
        <strong>{entry.title}</strong>
        <span className="desc">
          {label && label + " · "}
          {entry.description}
          {snippet && <Snippet text={snippet} term={term} />}
        </span>
      </span>
    </a>
  );
}

export default function Browse({ entries }: { entries: Entry[] }) {
  const [query, setQuery] = useState("");
  const { bodies, warm } = useBodies();
  useQueryParam((q) => {
    setQuery(q);
    warm();
  });
  const { saved, failed } = useBookmarks();
  const [savedOnly, setSavedOnly] = useState(false);
  useEffect(() => {
    if (new URLSearchParams(location.search).has("saved")) setSavedOnly(true);
  }, []);
  function showSaved(value: boolean) {
    setSavedOnly(value);
    setParam("saved", value ? "1" : "");
  }
  const bookmarks = entries.filter((entry) => saved.includes(entry.slug));
  const visible = savedOnly ? bookmarks : entries;
  const term = query.trim();
  const hits: Hit[] = term
    ? find(visible, term, bodies)
    : bookmarks.map((entry) => ({ entry }));
  function update(value: string) {
    if (!query && value) track("library_search_started");
    warm();
    setQuery(value);
    setParam("q", value.trim() ? value : "");
  }
  return (
    <>
      <div className="bar">
        <label className="search">
          <Search />
          <input
            value={query}
            type="search"
            aria-label="Search library"
            placeholder="Search skills, guides and references"
            onFocus={warm}
            onChange={(e) => update(e.target.value)}
          />
        </label>
        <button
          className="bookmark"
          type="button"
          aria-pressed={savedOnly}
          onClick={() => showSaved(!savedOnly)}
        >
          <Bookmark
            size={18}
            fill={savedOnly ? "currentColor" : "none"}
            aria-hidden
          />
          Saved ({bookmarks.length})
        </button>
      </div>
      {failed && (
        <p role="alert">Allow browser storage to access saved pages.</p>
      )}
      {savedOnly && !bookmarks.length ? (
        <section aria-live="polite">
          <h2>No saved pages</h2>
          <p>
            <button
              className="link"
              onClick={() => {
                update("");
                showSaved(false);
              }}
            >
              Browse the library
            </button>{" "}
            and choose Save on a resource page.
          </p>
        </section>
      ) : term || savedOnly ? (
        <section
          aria-live="polite"
          aria-label={term ? "Search results" : "Saved pages"}
        >
          <h2>
            {!term
              ? "Saved pages"
              : hits.length
                ? `${hits.length} result${hits.length === 1 ? "" : "s"}`
                : bodies
                  ? "No matches"
                  : "Searching the full text…"}
          </h2>
          {hits.length > 0 && (
            <div className="grid">
              {hits.map(({ entry, snippet, term: word }) => (
                <Card
                  key={entry.slug}
                  entry={entry}
                  label={entry.group}
                  snippet={snippet}
                  term={word}
                />
              ))}
            </div>
          )}
          {bodies && !hits.length && (
            <p>
              Try a shorter word, or{" "}
              <button className="link" onClick={() => update("")}>
                {savedOnly ? "show all saved pages" : "browse everything"}
              </button>
              .
            </p>
          )}
        </section>
      ) : (
        groups.map((group) => (
          <section key={group} id={group.toLowerCase()}>
            <h2>{group}</h2>
            <div className="grid">
              {entries
                .filter((e) => e.group === group)
                .map((e) => (
                  <Card key={e.slug} entry={e} />
                ))}
            </div>
          </section>
        ))
      )}
    </>
  );
}
