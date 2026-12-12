import "@fontsource-variable/inter/index.css";
import "./style.css";
export const metadata = {
  title: "Banger | UI skills and components",
  description:
    "Browse and install design skills, React components, workflows and UI review tools.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
