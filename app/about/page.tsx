import { repo } from "../footer";
import { meta } from "../search";
import Shell from "../shell";

export const metadata = meta(
  "/about/",
  "About Banger | UI design skills for coding agents",
  "How Banger helps coding agents design and review interfaces, where to find the source and how to send feedback.",
);

export default function About() {
  return (
    <Shell>
      <div className="sheet about">
        <h1>About Banger</h1>
        <p>
          Banger gives your coding agent a way to design and review an interface
          from a plain-language request. Describe what someone needs to do and
          the agent works out the layout, copy and interactions.
        </p>
        <h2>How it works</h2>
        <p>
          Say you want a booking page for a writing retreat. The agent needs to
          answer the questions a visitor will ask before reserving a spot. When
          is it? Where is it? What does it cost?{" "}
          <a href="/#process">See the retreat example</a>.
        </p>
        <p>
          Choose Lean for code checks or Verified for browser checks,
          screenshots and a design review. You can read the{" "}
          <a href="/library/">skills and guides</a> or inspect the{" "}
          <a href="/benchmarks/">benchmark pilot</a> to see how the process
          works in practice.
        </p>
        <h2>Who maintains Banger?</h2>
        <p>
          Banger is an open-source project maintained by{" "}
          <a href="https://github.com/samanx10">samanx10</a>. The{" "}
          <a href={repo}>source code</a> is available under the{" "}
          <a href={repo + "/blob/main/LICENSE"}>MIT license</a>. See the{" "}
          <a href="/changelog/">changelog</a> for recent releases.
        </p>
        <h2 id="feedback">Send feedback</h2>
        <p>
          GitHub issues are public. Leave out private project details and
          credentials.
        </p>
        <ul>
          <li>
            <a href={repo + "/issues/new?template=feedback.yml"}>
              Share feedback
            </a>
          </li>
          <li>
            <a href={repo + "/issues/new?template=feature_request.yml"}>
              Suggest a feature
            </a>
          </li>
          <li>
            <a href={repo + "/issues/new?template=bug_report.yml"}>
              Report a bug
            </a>
          </li>
          <li>
            <a href={repo + "/issues/new?template=reference_card.yml"}>
              Suggest a design reference
            </a>
          </li>
          <li>
            <a href={repo + "/security/advisories/new"}>
              Report a security issue privately
            </a>
          </li>
        </ul>
      </div>
    </Shell>
  );
}
