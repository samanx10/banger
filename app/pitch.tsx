import { useState } from "react";
import { track } from "./analytics";
import "@fontsource-variable/caveat";
import { CopyButton, installCommand, setupPrompt } from "./setup";
import styles from "./pitch.module.css";

function Daisy() {
  return (
    <svg aria-hidden="true" className={styles.daisy} viewBox="-54 -54 108 108">
      <g fill="#fff9e9" stroke="#fff9e9" strokeWidth="10">
        {Array.from({ length: 8 }, (_, i) => (
          <ellipse
            key={i}
            rx="13"
            ry="22"
            cy="-24"
            transform={`rotate(${45 * i})`}
          />
        ))}
      </g>
      <g fill="#fff9e9" stroke="#453224" strokeWidth="1.8">
        {Array.from({ length: 8 }, (_, i) => (
          <ellipse
            key={i}
            rx="11"
            ry="17"
            cy="-28"
            transform={`rotate(${45 * i})`}
          />
        ))}
        <circle r="18" fill="#ffc335" />
        <path
          d="M-8 3Q0 14 8 3"
          fill="none"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <g fill="#453224">
          <ellipse cx="-6" cy="-5" rx="1" ry="2.5" />
          <ellipse cx="6" cy="-5" rx="1" ry="2.5" />
        </g>
      </g>
    </svg>
  );
}
function Pencil() {
  return (
    <svg className={styles.pencil} aria-hidden="true" viewBox="0 0 44 226">
      <rect x="10" y="4" width="24" height="32" rx="7" fill="#f28b88" />
      <path fill="#ffd45e" d="M10 28H34V181L22 219 10 181Z" />
      <path fill="#f9ca93" d="M10 181L16 178L22 181L29 178L34 181L22 219Z" />
      <path fill="#2e3028" d="M18 206L26 206L22 219Z" />
      <path fill="#fff099" d="M10 28H16V178L10 181Z" />
      <path fill="#f0a50e" d="M16 28H29V178L22 181L16 178Z" />
      <path fill="#cb7507" d="M29 28H34V181L29 178Z" />
      <rect x="9" y="22" width="26" height="20" rx="2" fill="#9c9891" />
      <path stroke="#eae5dd" strokeWidth="3" d="M10 25H34M10 31H34M10 38H34" />
    </svg>
  );
}
export default function Pitch() {
  const [scope, setScope] = useState("Project");
  const command = installCommand + (scope === "This device" ? " --global" : "");
  return (
    <div className={styles.stack}>
      <div className={styles.paper}>
        <span aria-hidden="true" className={styles.note}>
          one
          <br />
          prompt!
        </span>
        <Daisy />
        <Pencil />
        <div className={styles.hand}>For builders who don’t design</div>
        <h1>
          Install once.
          <br />
          <em>Stop worrying about UI.</em>
        </h1>
        <p>
          Tell your coding agent what to build.
          <br /> Banger guides the layout, typography and spacing.
        </p>
        <div
          className={styles.scope}
          role="group"
          aria-label="Install location"
        >
          {["Project", "This device"].map((name) => (
            <button
              key={name}
              type="button"
              aria-pressed={scope === name}
              onClick={() => {
                setScope(name);
                track("setup_scope_selected", { scope: name });
              }}
            >
              {name}
            </button>
          ))}
        </div>
        <div className={styles.command} key={command}>
          <CopyButton
            label="Copy"
            method="command"
            scope={scope}
            value={command}
          >
            <code>{command}</code>
          </CopyButton>
        </div>
        <div className={styles.npm}>
          <span>npm</span>
          <a href="https://www.npmjs.com/package/banger-ui">View package and downloads ↗</a>
        </div>
        <div className={styles.agent}>
          <CopyButton
            label="Copy agent prompt"
            method="agent_prompt"
            key={scope}
            scope={scope}
            value={() => setupPrompt(command)}
          />
        </div>
      </div>
    </div>
  );
}
