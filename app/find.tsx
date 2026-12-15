"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Entry } from "./catalog";

export type Hit = { entry: Entry; snippet?: string; term?: string };
type Bodies = Record<string, string>;

let cache: Promise<Bodies> | null = null;
function loadBodies() {
  cache ??= fetch("/search-index.json")
    .then((response) => {
      if (!response.ok) throw new Error("Search index unavailable");
      return response.json() as Promise<Bodies>;
    })
    .catch(() => {
      cache = null;
      return {};
    });
  return cache;
}

// Loads the full-text index the first time `warm` is called (focus or typing).
export function useBodies() {
  const [bodies, set] = useState<Bodies | null>(null);
  const started = useRef(false);
  const warm = useCallback(() => {
    if (started.current) return;
    started.current = true;
    void loadBodies().then(set);
  }, []);
  return { bodies, warm };
}

const stem = (term: string) =>
  term.length > 3 && term.endsWith("s") && !term.endsWith("ss")
    ? term.slice(0, -1)
    : term;

export function find(entries: Entry[], query: string, bodies: Bodies | null) {
  const phrase = query.trim().toLowerCase().replace(/\s+/g, " ");
  if (!phrase) return [];
  const terms = phrase.split(" ").map(stem);
  const hits: (Hit & { score: number })[] = [];
  for (const entry of entries) {
    const title = entry.title.toLowerCase();
    const about = [entry.description, entry.id, entry.group]
      .join(" ")
      .toLowerCase();
    const raw = bodies?.[entry.slug] ?? "";
    const body = raw.toLowerCase();
    if (
      !terms.every(
        (t) => title.includes(t) || about.includes(t) || body.includes(t),
      )
    )
      continue;
    let score = 0;
    if (title.includes(phrase)) score += 100;
    if (about.includes(phrase)) score += 40;
    for (const t of terms) {
      if (title.includes(t)) score += 20;
      if (about.includes(t)) score += 8;
    }
    let snippet: string | undefined;
    let term: string | undefined;
    if (body) {
      const at = body.indexOf(phrase);
      const word = at >= 0 ? phrase : terms.find((t) => body.includes(t));
      const index = at >= 0 ? at : word ? body.indexOf(word) : -1;
      if (at >= 0) score += 10 + Math.min(body.split(phrase).length - 1, 10);
      if (word && index >= 0 && !title.includes(word)) {
        const from = Math.max(0, raw.lastIndexOf(" ", Math.max(0, index - 60)));
        const to = raw.indexOf(
          " ",
          Math.min(raw.length, index + word.length + 80),
        );
        snippet =
          (from > 0 ? "…" : "") +
          raw.slice(from, to < 0 ? raw.length : to).trim() +
          (to < 0 ? "" : "…");
        term = word;
      }
    }
    hits.push({ entry, snippet, term, score });
  }
  return hits
    .sort((a, b) => b.score - a.score)
    .map(({ entry, snippet, term }) => ({ entry, snippet, term }));
}

export function Snippet({ text, term }: { text: string; term?: string }) {
  if (!term) return <span className="snippet">{text}</span>;
  const index = text.toLowerCase().indexOf(term);
  if (index < 0) return <span className="snippet">{text}</span>;
  return (
    <span className="snippet">
      {text.slice(0, index)}
      <mark>{text.slice(index, index + term.length)}</mark>
      {text.slice(index + term.length)}
    </span>
  );
}

// Applies ?q= once on load, so links like /library/?q=dark+mode work.
export function useQueryParam(set: (value: string) => void) {
  const apply = useRef(set);
  useEffect(() => {
    const q = new URLSearchParams(location.search).get("q");
    if (q) apply.current(q);
  }, []);
}
