import type { ReactNode } from "react";
export function Disclosure({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <details
      style={{
        borderBlock: "1px solid var(--line,#ccc)",
        paddingBlock: "1em",
        width: "100%",
      }}
    >
      <summary style={{ cursor: "pointer", fontWeight: 600 }}>{label}</summary>
      <div style={{ paddingTop: 12 }}>{children}</div>
    </details>
  );
}
