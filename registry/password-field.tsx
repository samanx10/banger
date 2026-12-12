"use client";
import { useState, useId } from "react";
export function PasswordField({
  label = "Password",
  name = "password",
}: {
  label?: string;
  name?: string;
}) {
  const [show, set] = useState(false),
    id = useId();
  return (
    <div>
      <label htmlFor={id}>{label}</label>
      <div
        style={{
          display: "flex",
          border: "1px solid #888",
          borderRadius: 8,
          padding: 10,
          marginTop: 6,
          gap: 8,
        }}
      >
        <input
          id={id}
          name={name}
          autoComplete="current-password"
          type={show ? "text" : "password"}
          style={{
            minWidth: 0,
            flex: 1,
            width: "12em",
            font: "inherit",
            border: 0,
          }}
        />
        <button
          type="button"
          aria-controls={id}
          onClick={() => set(!show)}
          style={{
            background: "transparent",
            border: 0,
            color: "inherit",
            font: "inherit",
          }}
        >
          {show ? "Hide" : "Show"}
        </button>
      </div>
    </div>
  );
}
