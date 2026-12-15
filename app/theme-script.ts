export const themeKey = "banger-theme";
export const themeColors = { light: "#ffffff", dark: "#0d1124" };

// Inlined in the layout and run before first paint so the saved or system
// theme applies without a flash. Keep it dependency-free.
export const themeScript = `(function(){try{var t=localStorage.getItem("${themeKey}");if(t!=="dark"&&t!=="light")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.dataset.theme=t;var c=t==="dark"?"${themeColors.dark}":"${themeColors.light}";document.querySelectorAll('meta[name="theme-color"]').forEach(function(m){m.setAttribute("content",c)})}catch(e){}})()`;
