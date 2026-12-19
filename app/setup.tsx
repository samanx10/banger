"use client";
import { track } from "./analytics";
import { useState } from "react";
import { Copy, Check } from "lucide-react";
import { version } from "../package.json";
export const installCommand = `npx github:samanx10/banger#cli-v${version}`;
export function setupPrompt(command = installCommand) {
  const global = command.includes("--global");
  const doctor = installCommand + " doctor" + (global ? " --global" : "");
  return `Set up Banger for ${global ? "my account on this device" : "this project"}. Check Node.js 22+ and Git. Run \`${command} --dry-run\` first. If there are no conflicts or unexpected changes, run \`${command}\`. Preserve existing rules. Verify with \`${doctor}\`. When I say "use Banger", follow \`${global ? "~/" : ""}.agents/skills/banger-ui/SKILL.md\`. Tell me when to start a fresh session. Do not commit or push.`;
}
export function CopyButton({
  value,
  label,
  method,
  scope = "Project",
  children,
}: {
  method?: "command" | "agent_prompt";
  scope?: string;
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
          if (method) track("setup_copied", { method, scope });
          else track("resource_copied", { label });
        } catch {
          set("Select text to copy");
          track("copy_failed", { label });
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
