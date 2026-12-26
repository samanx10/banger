"use client";
import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { track } from "../../analytics";
import { CopyButton } from "../../setup";

const field = /`?\{\{\s*([^}]+?)\s*\}\}`?/g;
const hint = (name: string) => (name === "idea" ? "your idea" : name);
const assistants = [
  ["Claude", "https://claude.ai/new?q="],
  ["ChatGPT", "https://chatgpt.com/?q="],
];
// Long addresses get cut off or rejected on the way to the assistant.
const maxAddress = 8000;

export default function PromptRunner({
  slug,
  body,
}: {
  slug: string;
  body: string;
}) {
  const [values, setValues] = useState<Record<string, string>>({});
  const [tooLong, setTooLong] = useState(false);
  const names = [...new Set(Array.from(body.matchAll(field), (m) => m[1]))];
  const prompt = body.replace(
    field,
    (_, name: string) => values[name]?.trim() || "[" + hint(name) + "]",
  );
  return (
    <section className="runner" aria-labelledby="run-prompt">
      <h2 id="run-prompt">Use this prompt</h2>
      {names.map((name) => (
        <label key={name}>
          {hint(name).replace(/^./, (c) => c.toUpperCase())}
          <textarea
            rows={3}
            autoComplete="off"
            value={values[name] ?? ""}
            onChange={(e) => {
              setTooLong(false);
              setValues({ ...values, [name]: e.target.value });
            }}
          />
        </label>
      ))}
      <div className="tools">
        <CopyButton label="Copy prompt" value={prompt} />
        {assistants.map(([name, base]) => (
          <button
            key={name}
            type="button"
            className="bookmark"
            onClick={() => {
              const url = base + encodeURIComponent(prompt);
              setTooLong(url.length > maxAddress);
              if (url.length > maxAddress) return;
              window.open(url, "_blank", "noopener,noreferrer");
              track("prompt_opened", { assistant: name, resource: slug });
            }}
          >
            Open in {name} <ArrowUpRight size={16} aria-hidden="true" />
          </button>
        ))}
      </div>
      <p role="alert">
        {tooLong &&
          "That is too long to open in a link. Use Copy prompt and paste it instead."}
      </p>
      <p className="hint">
        Opening sends the prompt, with anything you typed, to that service in a
        new tab. Depending on the service it is filled in for you to review or
        sent straight away.
      </p>
    </section>
  );
}
