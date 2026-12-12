import { meta } from "../search";
export const metadata = meta(
  "/auto/",
  "Install Banger UI skills for coding agents | Auto mode",
  "Install Banger with one npx command or a setup prompt. Use it in one project, a GitHub clone or across your device on macOS, Windows and Linux.",
);
export default function AutoLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
