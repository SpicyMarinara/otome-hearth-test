// The look switch: Midnight, Pearl or Follow system, kept in this browser where the game keeps it
// (otome-forge:look:v1), so the web version in play/ opens in the same look. The script in <head> sets the look
// before the first paint; this keeps it in step with the switch and, on Follow system, with the system's setting.
const STORAGE_KEY = "otome-forge:look:v1";
const THEME_COLORS = { midnight: "#15122b", pearl: "#f7f1ec" };
const systemDark = window.matchMedia("(prefers-color-scheme: dark)");

function readChoice() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored === "midnight" || stored === "pearl" ? stored : "system";
  } catch {
    return "system";
  }
}

let choice = readChoice();

function apply() {
  const look = choice === "system" ? (systemDark.matches ? "midnight" : "pearl") : choice;
  document.documentElement.setAttribute("data-look", look);
  for (const meta of document.querySelectorAll('meta[name="theme-color"]')) meta.content = THEME_COLORS[look];
  // The enlarged screenshot (viewer.js opens the link's picture) in the same look.
  for (const link of document.querySelectorAll(".shots a")) {
    link.href = `img/${look === "midnight" ? "midnight/" : ""}${link.pathname.split("/").pop()}`;
  }
}

for (const option of document.querySelectorAll('.look input[name="look"]')) {
  option.checked = option.value === choice;
  option.addEventListener("change", () => {
    choice = option.value;
    try {
      localStorage.setItem(STORAGE_KEY, choice);
    } catch {
      // Not kept; the choice still applies until the page closes.
    }
    apply();
  });
}
systemDark.addEventListener("change", apply);
apply();
