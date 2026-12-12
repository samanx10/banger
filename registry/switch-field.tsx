"use client";
import { useState } from "react";
export function SwitchField({
  label,
  initial = false,
  onChange,
}: {
  label: string;
  initial?: boolean;
  onChange?: (value: boolean) => void;
}) {
  const [checked, set] = useState(initial);
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => {
        set(!checked);
        onChange?.(!checked);
      }}
      style={{
        display: "flex",
        alignItems: "center",
        gap: 20,
        background: "none",
        border: 0,
        color: "inherit",
        font: "inherit",
        minHeight: 44,
      }}
    >
      {label}
      <span
        aria-hidden
        style={{
          background: checked ? "var(--accent-color,#2424dc)" : "#666",
          width: 46,
          borderRadius: 20,
          padding: 3,
          boxSizing: "border-box",
        }}
      >
        <span
          style={{
            display: "block",
            width: 20,
            height: 20,
            borderRadius: "50%",
            background: "white",
            marginLeft: checked ? 20 : 0,
          }}
        />
      </span>
    </button>
  );
}
