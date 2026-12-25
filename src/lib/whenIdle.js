// Lance une tâche lourde quand le navigateur a fini l'essentiel, ou dès que le
// visiteur commence à défiler. Renvoie de quoi l'annuler.
export function whenIdle(run) {
  const idle = "requestIdleCallback" in window;
  const start = () => {
    cancel();
    run();
  };
  const id = idle
    ? window.requestIdleCallback(start, { timeout: 2000 })
    : window.setTimeout(start, 300);
  window.addEventListener("scroll", start, { passive: true });

  function cancel() {
    if (idle) window.cancelIdleCallback(id);
    else window.clearTimeout(id);
    window.removeEventListener("scroll", start);
  }
  return cancel;
}
