/**
 * iOS Safari (and some Android browsers) tear down long-lived fetch/SSE bodies when
 * the user leaves the app. Those errors are often `NetworkError` / `Load failed`,
 * not `AbortError`, and the AbortController signal may still be unabortéd.
 */
export function isAbortError(error: unknown): boolean {
  return error instanceof Error && error.name === "AbortError";
}

/** Browsers can report the torn-down body a little after the page becomes visible again. */
const RECENTLY_HIDDEN_MS = 30_000;

let lastHiddenAt: number | null = null;

if (typeof document !== "undefined") {
  if (document.visibilityState === "hidden") lastHiddenAt = Date.now();
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") lastHiddenAt = Date.now();
  });
}

/** Always false on the server: there is no app to leave. */
export function pageWasRecentlyHidden(now: number = Date.now()): boolean {
  if (typeof document === "undefined") return false;
  if (document.visibilityState === "hidden") return true;
  return lastHiddenAt != null && now - lastHiddenAt <= RECENTLY_HIDDEN_MS;
}

function isTransportError(error: Error): boolean {
  const name = error.name.toLowerCase();
  const message = error.message.toLowerCase();
  if (name === "networkerror" || name === "typeerror") {
    if (
      !message ||
      message.includes("load failed") ||
      message.includes("failed to fetch") ||
      message.includes("network") ||
      message.includes("connection") ||
      message.includes("aborted")
    ) {
      return true;
    }
  }
  return (
    message.includes("load failed") ||
    message.includes("failed to fetch") ||
    message.includes("networkerror") ||
    message.includes("network request failed") ||
    (message.includes("connection") && message.includes("lost")) ||
    message.includes("the operation was aborted")
  );
}

/**
 * A transport error only counts as "the user left the app" when the page was actually
 * hidden; the same errors on a visible page are real failures (server cut, timeout).
 */
export function isBenignStreamDisconnect(error: unknown): boolean {
  if (isAbortError(error)) return true;
  if (!(error instanceof Error)) return false;
  return isTransportError(error) && pageWasRecentlyHidden();
}

/** Soft copy when a stream dies because the tab/app was backgrounded. */
export const CONNECTION_INTERRUPTED_MESSAGE =
  "The connection paused when you left the app. Tap Re-run to continue.";
