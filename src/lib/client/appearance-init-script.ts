export const NEXT_THEMES_STORAGE_KEY = "theme";

export const appearanceInitScript = `(function(){try{var e=document.documentElement;var t=localStorage.getItem("${NEXT_THEMES_STORAGE_KEY}");var d=window.matchMedia("(prefers-color-scheme: dark)").matches;var s=t==="dark"||(!t||t==="system")&&d;e.classList.toggle("dark",s)}catch(n){}})();`;
