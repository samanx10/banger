"use client";
import { useState } from "react";
import { Copy, Check } from "lucide-react";
export function setupPrompt(
  url: string,
  os: string,
  machine = false,
  git = false,
) {
  return `Set up Banger UI for ${machine ? "my user account on this device" : git ? "this local clone of my GitHub repo" : "this project"} on ${os}. Download ${url} to a temporary file named banger.mjs. Inspect the script before running it. Check Node.js 22+ and existing project instructions. Run node <temporary-file>${machine ? " --global" : ""} from ${machine ? "my home folder" : "the project root"} to preview. Preserve all existing settings and check for conflicts, unexpected changes, or symlinks. If safe, repeat with --apply. Do not enable hooks, install external services, commit, or push. Verify the installed ui-director skill, templates and instruction paths, and tell me if I need to restart or adjust tool permissions. For UI tasks, make design choices based on my product, use the appropriate Banger workflow, and check the result in a browser.`;
}
export function CopyButton({
  value,
  label,
}: {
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
      {status === "Copied" ? <Check size={18} /> : <Copy size={18} />}
      <span aria-live="polite">{status || label}</span>
    </button>
  );
}
