export function currentHash(fallback = "monitor"): string {
  if (typeof window === "undefined") return fallback;
  return window.location.hash.replace("#", "") || fallback;
}

export function scrollToSection(id: string) {
  if (typeof document === "undefined" || !id) return;
  const run = () => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  run();
  requestAnimationFrame(run);
  window.setTimeout(run, 80);
  window.setTimeout(run, 250);
  window.setTimeout(run, 450);
}

export function goToDashboardSection(hash: string) {
  const id = hash.replace("#", "");
  if (!id) return;
  const next = `/dashboard#${id}`;
  if (`${window.location.pathname}${window.location.hash}` !== next) {
    window.history.pushState(null, "", next);
  }
  window.dispatchEvent(new Event("hashchange"));
  scrollToSection(id);
}
