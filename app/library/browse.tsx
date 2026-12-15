"use client";
import { useState } from "react";
import { Search } from "lucide-react";
import type { Entry } from "../catalog";
import { find, Snippet, useBodies, useQueryParam } from "../find";
import { track } from "../analytics";

const groups = ["Skills", "Workflows", "References", "Docs"] as const;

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
  const term = query.trim();
  const hits = term ? find(entries, term, bodies) : [];
  function update(value: string) {
    if (!query && value) track("library_search_started");
    warm();
    setQuery(value);
    const url = new URL(location.href);
    if (value.trim()) url.searchParams.set("q", value);
    else url.searchParams.delete("q");
    history.replaceState(null, "", url);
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
      </div>
      {term ? (
        <section aria-live="polite" aria-label="Search results">
          <h2>
            {hits.length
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
                browse everything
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
