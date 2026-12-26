"use client";
import { useEffect, useState } from "react";
import { Bookmark } from "lucide-react";

const key = "banger-bookmarks";

function read(): string[] {
  const raw = localStorage.getItem(key);
  if (!raw) return [];
  try {
    const data: unknown = JSON.parse(raw);
    return Array.isArray(data)
      ? data.filter((item) => typeof item === "string")
      : [];
  } catch {
    return [];
  }
}

export function useBookmarks() {
  const [saved, setSaved] = useState<string[]>([]);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    function sync() {
      try {
        setSaved(read());
        setFailed(false);
      } catch {
        setFailed(true);
      }
    }
    sync();
    window.addEventListener("storage", sync);
    window.addEventListener("pageshow", sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener("pageshow", sync);
    };
  }, []);

  function toggle(slug: string) {
    try {
      const current = read();
      const next = current.includes(slug)
        ? current.filter((item) => item !== slug)
        : [...current, slug];
      localStorage.setItem(key, JSON.stringify(next));
      setSaved(next);
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }

  return { saved, failed, toggle };
}

export function BookmarkButton({ slug }: { slug: string }) {
  const { saved, failed, toggle } = useBookmarks();
  const selected = saved.includes(slug);
  return (
    <>
      <button
        className="bookmark"
        type="button"
        aria-pressed={selected}
        onClick={() => toggle(slug)}
      >
        <Bookmark
          size={18}
          fill={selected ? "currentColor" : "none"}
          aria-hidden
        />
        {selected ? "Saved" : "Save"}
      </button>
      {failed && (
        <span role="alert">
          Could not save changes. Allow browser storage and try again.
        </span>
      )}
    </>
  );
}
