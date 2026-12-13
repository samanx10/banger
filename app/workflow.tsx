import { track } from "./analytics";
import { useState } from "react";
import { CopyButton } from "./setup";

export const example = "Build a landing page for my writing retreat.";

export default function Workflow() {
  const [enabled, setEnabled] = useState(true);
  return (
    <section id="process" aria-labelledby="comparison">
      <div className="explain">
        <h2 id="comparison">
          Same request. <em>Different design.</em>
        </h2>
        <blockquote>“{example}”</blockquote>
        <CopyButton label="Copy request" value={example} />
        <p>
          Once installed, Banger tells your agent to use the right design skills
          for each UI task. You just describe what you need.
        </p>
      </div>
      <div>
        <div className="compare" role="group" aria-label="Example designs">
          {["Without Banger", "With Banger"].map((label, i) => (
            <button
              key={label}
              aria-pressed={enabled === Boolean(i)}
              onClick={() => {
                setEnabled(Boolean(i));
                track("comparison_selected", { version: label });
              }}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="sample" aria-live="polite">
          {enabled ? (
            <div className="retreat">
              <div>
                <small>12–16 June · Tuscany</small>
                <strong>
                  Five days
                  <br />
                  to <em>write.</em>
                </strong>
                <span>Reserve a spot ↗</span>
              </div>
              <div className="valley" />
            </div>
          ) : (
            <div className="basic">
              <strong>Writing Retreat</strong>
              <p>Unlock your creative potential in Tuscany.</p>
              <small>12–16 June</small>
              <span>Learn more</span>
            </div>
          )}
        </div>
        <p className="decision">
          {enabled ? (
            <>
              The <a href="#ui-director">director</a> puts dates and location
              first. The <a href="#ux-writing">writing skill</a> makes the next
              step clear.
            </>
          ) : (
            "The same details sit below a generic headline. “Learn more” leaves visitors guessing how to book."
          )}
        </p>
        <small>Illustrative comparison using the same retreat details.</small>
      </div>
    </section>
  );
}
