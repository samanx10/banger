import "@fontsource-variable/inter/index.css";
import "@fontsource-variable/newsreader/wght.css";
import "@fontsource-variable/newsreader/wght-italic.css";
import "./style.css";
export const metadata = {
  title: "Banger | A UI design system for coding agents",
  description:
    "Give your coding agent a design process for every project, from the first layout to the final visual check.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
