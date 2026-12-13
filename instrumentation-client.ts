import { track } from "./app/analytics";

document.addEventListener(
  "click",
  (event) => {
    if (!(event.target instanceof Element)) return;
    const link = event.target.closest("a");
    if (!link) return;
    if (link.hasAttribute("download")) {
      track(
        link.pathname.startsWith("/kits/")
          ? "kit_download_clicked"
          : "resource_download_clicked",
        { path: link.pathname },
      );
    } else if (link.hostname === "github.com") {
      track("github_clicked");
    } else if (link.pathname === "/auto/") {
      track("auto_mode_clicked");
    }
  },
  true,
);
