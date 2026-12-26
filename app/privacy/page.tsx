import Shell from "../shell";
import { meta } from "../search";

export const metadata = meta(
  "/privacy/",
  "Privacy | Banger",
  "What Banger’s website measures, what it never collects, how Do Not Track and Global Privacy Control are respected, and how to ask a question.",
);
const events = [
  ["Page views and page leaves", "Which page was opened and when you left it."],
  [
    "Setup actions",
    "Copying the install command or agent prompt, the install location you picked (project or device) and the kit you chose.",
  ],
  [
    "Library actions",
    "Opening, copying or downloading a resource (its name or path), and that a search was started. The words you search for are not sent, and they are masked in any page address that contains them.",
  ],
  [
    "Prompt actions",
    "Copying a prompt, or which assistant you opened it in and from which page. What you type into a prompt field is never sent to analytics.",
  ],
  [
    "Clicks out",
    "Clicking through to GitHub or to Auto mode, and starting or finishing the setup video.",
  ],
  [
    "Performance and errors",
    "Page speed measurements (Core Web Vitals) and JavaScript errors, so broken pages can be fixed.",
  ],
];
export default function Privacy() {
  return (
    <Shell>
      <div className="sheet">
        <h1>Privacy</h1>
        <p>
          Banger is a free, open-source kit. The website counts visits and a few
          actions to learn whether the setup instructions work. It does not set
          cookies, build profiles or record sessions. Last updated 26 December
          2026.
        </p>
        <article>
          <h2>Where analytics run</h2>
          <p>
            Analytics only run on <strong>lab.samanp.xyz</strong>. Copies of the
            site, local builds and the Banger CLI send nothing. The CLI and the
            installed kit contain no telemetry.
          </p>
          <p>
            Analytics are switched off entirely if your browser sends{" "}
            <strong>Do Not Track</strong> or{" "}
            <strong>Global Privacy Control</strong>. In that case the analytics
            code is not even loaded.
          </p>
          <h2>What is collected</h2>
          <p>
            We use <a href="https://posthog.com/">PostHog</a> in cookieless
            mode. It stores nothing on your device and counts unique visitors
            with a server-side hash that rotates daily, so you cannot be
            recognised across days. Automatic click capture, session recording
            and surveys are off, and no account or person profile is created.
          </p>
          <table tabIndex={0}>
            <thead>
              <tr>
                <th>Event</th>
                <th>What it records</th>
              </tr>
            </thead>
            <tbody>
              {events.map(([name, detail]) => (
                <tr key={name}>
                  <td>{name}</td>
                  <td>{detail}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>
            Each event also carries what any web request reveals: the page
            address, the referring site, browser and operating system, screen
            size and an approximate location (country and city) that PostHog
            derives from your IP address. Fields that look like emails, tokens
            or keys are masked before sending.
          </p>
          <h2>Opening a prompt in an assistant</h2>
          <p>
            Prompt pages can open Claude or ChatGPT. Nothing leaves the page
            until you press one of those buttons. The button then puts the
            prompt, including what you typed, in the address of the new tab, so
            Anthropic or OpenAI receives it and it may appear in your browser
            history. Do not type secrets or personal data there.
          </p>
          <h2>Where data goes</h2>
          <ul>
            <li>
              <strong>PostHog</strong> (United States) receives the events
              above.
            </li>
            <li>
              <strong>Cloudflare</strong> hosts the site and, like any host,
              sees requests to serve them.
            </li>
            <li>
              <strong>GitHub</strong>: the home page asks GitHub’s public API
              for the repository’s star count, so GitHub sees that request from
              your browser.
            </li>
          </ul>
          <p>Nothing is sold or shared with advertisers.</p>
          <h2>Stored on your device</h2>
          <p>
            Your theme choice and saved library pages stay in this browser’s
            local storage under <code>banger-theme</code> and{" "}
            <code>banger-bookmarks</code>. The site does not send your saved
            list to a server. Remove a bookmark from its page or clear site
            data to remove both preferences.
          </p>
          <h2>Questions and requests</h2>
          <p>
            Open an issue on{" "}
            <a href="https://github.com/samanx10/banger/issues">GitHub</a>. For
            anything you would rather not post publicly, say so in a short issue
            and the maintainer will arrange a private channel.
          </p>
        </article>
      </div>
    </Shell>
  );
}
