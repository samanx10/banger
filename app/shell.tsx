import Footer from "./footer";
import { ThemeToggle } from "./theme";

export default function Shell({ children }: { children: React.ReactNode }) {
  return (
    <main className="reader auto">
      <a className="skip" href="#content">
        Skip to content
      </a>
      <header>
        <a className="brand" href="/">
          Banger
        </a>
        <div className="actions">
          <ThemeToggle />
          <a className="primary" href="/auto/">
            Install Banger ↗
          </a>
        </div>
      </header>
      <span id="content" tabIndex={-1} />
      {children}
      <Footer />
    </main>
  );
}
