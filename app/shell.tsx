import Footer from "./footer";
import { ThemeToggle } from "./theme";

export default function Shell({ children }: { children: React.ReactNode }) {
  return (
    <main className="reader auto">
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
      {children}
      <Footer />
    </main>
  );
}
