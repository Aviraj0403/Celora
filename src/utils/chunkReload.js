// After a new deploy, a tab that still runs the old build asks for page files that no longer exist.
// Reloading once fetches the new build. The timestamp stops a reload loop if the file is really missing.
const KEY = "celora:chunk-reload";
const WINDOW_MS = 30000;

export const isChunkError = (error) =>
  /dynamically imported module|Importing a module script failed|error loading dynamically imported|Loading chunk .* failed|Unable to preload CSS/i.test(
    String(error?.message || error || "")
  );

/** Reloads the page once per 30 seconds. Returns false when it already did, so the caller can show a message instead. */
export const reloadOnce = () => {
  try {
    const last = Number(sessionStorage.getItem(KEY) || 0);
    if (Date.now() - last < WINDOW_MS) return false;
    sessionStorage.setItem(KEY, String(Date.now()));
  } catch { /* storage blocked: still try once */ }
  window.location.reload();
  return true;
};
