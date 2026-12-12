"use client";
import { useState, useId } from "react";
export function CharacterField({
  label,
  name,
  limit = 120,
}: {
  label: string;
  name: string;
  limit?: number;
}) {
  const [value, set] = useState(""),
    id = useId();
  return (
    <div style={{ width: "100%" }}>
      <label htmlFor={id}>{label}</label>
      <textarea
        id={id}
        name={name}
        aria-describedby={id + "-count"}
        value={value}
        maxLength={limit}
        onChange={(e) => set(e.target.value)}
        style={{
          display: "block",
          boxSizing: "border-box",
          width: "100%",
          marginBlock: 8,
          padding: 10,
          font: "inherit",
          borderRadius: 8,
        }}
      />
      <small id={id + "-count"}>{limit - value.length} characters left</small>
    </div>
  );
}
