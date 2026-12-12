"use client";
import { useState } from "react";
import { Copy, Check } from "lucide-react";
export const installCommand = "npx github:samanx10/ui-lab#cli-v1";
export function setupPrompt(command = installCommand) {
  return `Set up Banger for ${command.includes("--global") ? "my account on this device" : "this project"}. Check Node.js 22+ and Git. Run \`${command} --preview\` first. If there are no conflicts or unexpected changes, run \`${command}\`. Preserve existing rules, verify the installation, and tell me when to start a fresh session. Do not commit or push.`;
}
export function CopyButton({
  value,
  label,
  children,
}: {
  children?: React.ReactNode;
  value: string | (() => string);
  label: string;
}) {
  const [status, set] = useState("");
  return (
    <button
      className="copy"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(
            typeof value === "function" ? value() : value,
          );
          set("Copied");
        } catch {
          set("Select text to copy");
        }
        setTimeout(() => set(""), 2000);
      }}
    >
      {children}
      {status === "Copied" ? <Check size={18} /> : <Copy size={18} />}
      <span aria-live="polite">{status || label}</span>
    </button>
  );
}
