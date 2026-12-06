const RELOAD_KEY = 'wof:preload-reload';

export function registerPreloadRecovery(): void {
  window.addEventListener('vite:preloadError', (event) => {
    try {
      const key = `${RELOAD_KEY}:${import.meta.url}`;
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, '1');
    } catch {
      return;
    }
    event.preventDefault();
    window.location.reload();
  });
}
