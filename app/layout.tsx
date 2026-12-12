import "@fontsource-variable/inter/index.css";
import "@fontsource-variable/newsreader/wght.css";
import "@fontsource-variable/newsreader/wght-italic.css";
import "./style.css";
export const metadata = {
  title: "Banger | A UI design system for coding agents",
  description:
    "Install Banger once. Describe what you want, and your coding agent uses the kit to design and build your UI.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
