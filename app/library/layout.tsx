export default function LibraryLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <main className="reader auto">
      <header>
        <a className="brand" href="/">
          Banger
        </a>
        <a className="primary" href="/auto/">
          Install Banger ↗
        </a>
      </header>
      {children}
      <footer>
        <a href="/">Home</a>
        <a href="/library/">Library</a>
        <a href="https://github.com/samanx10/banger">GitHub ↗</a>
      </footer>
    </main>
  );
}
