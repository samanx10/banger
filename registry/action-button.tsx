import type { ComponentProps } from "react";
export function ActionButton({
  pending = false,
  children,
  disabled,
  style,
  ...props
}: ComponentProps<"button"> & { pending?: boolean }) {
  return (
    <button
      type="button"
      {...props}
      disabled={pending || disabled}
      aria-busy={pending}
      style={{
        background: "var(--action-bg,#18181b)",
        color: "var(--action-fg,white)",
        padding: ".7em 1.2em",
        borderRadius: 10,
        border: 0,
        opacity: pending || disabled ? 0.7 : 1,
        ...style,
      }}
    >
      {children}
      {pending ? "…" : ""}
    </button>
  );
}
