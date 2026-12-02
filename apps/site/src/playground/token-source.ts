export interface TokenSourceOptions {
  fetchToken: () => Promise<string>;
  onToken: (token: string) => void;
  /** true while the demo token endpoint is failing (and being retried). */
  onUnavailable: (unavailable: boolean) => void;
  minIntervalMs?: number;
  maxBackoffMs?: number;
}

/**
 * Hands out demo tokens with an in-flight guard, a minimum interval between
 * fetches and exponential backoff on failure. Requests that arrive too early
 * are coalesced into one deferred fetch.
 */
export function createTokenSource(opts: TokenSourceOptions) {
  const minInterval = opts.minIntervalMs ?? 5_000;
  const maxBackoff = opts.maxBackoffMs ?? 60_000;
  let inFlight = false;
  let failures = 0;
  let lastStart = -Infinity;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let stopped = false;

  const delay = () =>
    failures === 0
      ? minInterval
      : Math.min(maxBackoff, minInterval * 2 ** failures);

  async function run() {
    inFlight = true;
    lastStart = Date.now();
    try {
      const token = await opts.fetchToken();
      failures = 0;
      if (!stopped) {
        opts.onUnavailable(false);
        opts.onToken(token);
      }
    } catch {
      failures++;
      inFlight = false;
      if (!stopped) {
        opts.onUnavailable(true);
        request(); // retry after the backoff
      }
    } finally {
      inFlight = false;
    }
  }

  function request() {
    if (stopped || inFlight || timer !== undefined) return;
    const wait = lastStart + delay() - Date.now();
    if (wait <= 0) {
      void run();
      return;
    }
    timer = setTimeout(() => {
      timer = undefined;
      void run();
    }, wait);
  }

  return {
    request,
    stop() {
      stopped = true;
      clearTimeout(timer);
      timer = undefined;
    },
  };
}
