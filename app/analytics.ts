const token = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN;
const host = process.env.NEXT_PUBLIC_POSTHOG_HOST;

const withoutSearch = <T>(value: T): T =>
  JSON.parse(JSON.stringify(value).replace(/([?&]q=)[^&#"\\]*/g, "$1masked"));

async function connect() {
  if (
    typeof window === "undefined" ||
    location.hostname !== "lab.samanp.xyz" ||
    !token?.startsWith("phc_") ||
    !host ||
    navigator.doNotTrack === "1" ||
    ("globalPrivacyControl" in navigator && navigator.globalPrivacyControl)
  )
    return;

  const { default: posthog } = await import("posthog-js");
  posthog.init(token, {
    api_host: host,
    cookieless_mode: "always",
    person_profiles: "never",
    autocapture: false,
    capture_pageview: "history_change",
    capture_pageleave: true,
    capture_performance: { web_vitals: true },
    capture_exceptions: true,
    disable_session_recording: true,
    disable_surveys: true,
    mask_personal_data_properties: true,
    custom_personal_data_properties: ["email", "token", "code", "key"],
    before_send(event) {
      if (!event) return event;
      // Search terms live in ?q=, so they would otherwise travel in page and referrer URLs.
      event.properties = withoutSearch(event.properties);
      event.$set = event.$set && withoutSearch(event.$set);
      event.$set_once = event.$set_once && withoutSearch(event.$set_once);
      event.properties.site = "banger";
      return event;
    },
  });
  return posthog;
}

const client = connect().catch(() => undefined);

export function track(event: string, properties?: Record<string, string>) {
  void client.then((sdk) => sdk?.capture(event, properties));
}
