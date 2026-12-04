/**
 * Runs synchronously in <head> before the first paint, so a returning visitor
 * who chose dark mode never sees a flash of the light theme. Kept dependency-
 * free and wrapped in try/catch: localStorage throws in some privacy modes.
 * The storage key/values match what the site has always used ("theme").
 */
export const THEME_STORAGE_KEY = "theme";

export const themeScript = `(function(){try{var t=null;try{t=localStorage.getItem("${THEME_STORAGE_KEY}")}catch(e){}var d=t==="dark"||(t!=="light"&&window.matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",d)}catch(e){}})();`;
