const RELOAD_KEY = 'wof:preload-reload';
const RELOAD_COOLDOWN_MS = 5 * 60_000;

export function registerPreloadRecovery(): void {
  window.addEventListener('vite:preloadError', (event) => {
    try {
      const key = `${RELOAD_KEY}:${import.meta.url}`;
      const lastReload = Number(sessionStorage.getItem(key));
      const now = Date.now();
      if (lastReload && now >= lastReload && now - lastReload < RELOAD_COOLDOWN_MS) return;
      sessionStorage.setItem(key, String(now));
    } catch {
      return;
    }
    event.preventDefault();
    window.location.reload();
  });
}
