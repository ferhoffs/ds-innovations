/** Lets the hero start its entrance at the moment the intro lifts. */
export function onReveal(run: () => void) {
  const c = document.documentElement.classList;
  if (c.contains("no-intro") || c.contains("intro-lift") || c.contains("intro-done")) {
    run();
    return () => {};
  }
  window.addEventListener("intro:lift", run, { once: true });
  return () => window.removeEventListener("intro:lift", run);
}
/** Heavy setup waits for the still moment in the intro. */
export function onHold(run: () => void) {
  const c = document.documentElement.classList;
  if (c.contains("no-intro") || c.contains("intro-hold") || c.contains("intro-done")) {
    run();
    return () => {};
  }
  window.addEventListener("intro:hold", run, { once: true });
  return () => window.removeEventListener("intro:hold", run);
}
export const INTRO_SCRIPT = `try{if(sessionStorage.getItem("ds-intro")||matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.classList.add("no-intro")}catch(e){}`;
