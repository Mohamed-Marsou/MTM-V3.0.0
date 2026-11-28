/**
 * Runs a task once the loading screen has gone and the browser has a quiet moment.
 * Returns a function that cancels it.
 */
export function afterLoader(task: () => void): () => void {
  const root = document.documentElement;
  let idle = 0;
  let timer = 0;
  let observer: MutationObserver | null = null;

  const later = () => {
    // Safari has no requestIdleCallback yet.
    if ("requestIdleCallback" in window) idle = window.requestIdleCallback(() => task(), { timeout: 800 });
    else timer = (window as Window).setTimeout(task, 120);
  };

  if (!root.hasAttribute("data-loading")) later();
  else {
    observer = new MutationObserver(() => {
      if (root.getAttribute("data-loading") === "run") return;
      observer?.disconnect();
      later();
    });
    observer.observe(root, { attributes: true, attributeFilter: ["data-loading"] });
  }

  return () => {
    observer?.disconnect();
    if (idle) window.cancelIdleCallback(idle);
    window.clearTimeout(timer);
  };
}
