import type { Metadata } from "next";
import { Search } from "lucide-react";
import Shell from "./shell";

export const metadata: Metadata = {
  title: "Page not found | Banger",
  description: "This page doesn’t exist. Search the Banger library instead.",
  robots: { index: false, follow: true },
};
export default function NotFound() {
  return (
    <Shell>
      <div className="sheet missing">
        <h1>This page doesn’t exist</h1>
        <p>
          The link may be old or mistyped. Search the library, or start from one
          of these pages.
        </p>
        <form action="/library/" method="get" role="search">
          <label className="search">
            <Search />
            <input
              type="search"
              name="q"
              aria-label="Search library"
              placeholder="Search library"
            />
          </label>
          <button className="primary" type="submit">
            Search
          </button>
        </form>
        <ul>
          <li>
            <a href="/">Home</a>
          </li>
          <li>
            <a href="/library/">Design library</a>
          </li>
          <li>
            <a href="/auto/">Install Banger</a>
          </li>
          <li>
            <a href="/changelog/">Changelog</a>
          </li>
        </ul>
      </div>
    </Shell>
  );
}
