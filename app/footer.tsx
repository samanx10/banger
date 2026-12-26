export const repo = "https://github.com/samanx10/banger";

export default function Footer() {
  return (
    <footer>
      <a className="brand" href="/">
        Banger
      </a>
      <nav aria-label="Site">
        <a href="/about/">About</a>
        <a href="/about/#feedback">Feedback</a>
        <a href="/library/">Library</a>
        <a href="/changelog/">Changelog</a>
        <a href="/benchmarks/">Benchmarks</a>
        <a href="/showcase/">Showcase</a>
        <a href="/privacy/">Privacy</a>
        <a href={repo}>GitHub ↗</a>
        <a href={repo + "/blob/main/LICENSE"}>MIT License ↗</a>
      </nav>
    </footer>
  );
}
