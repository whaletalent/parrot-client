export const DEMO_TOKEN_KEY = "parrot:demo-token";

export interface DemoTokenFetcherOptions {
  /** The Worker base URL (PARROT_URL). */
  url: string;
  /** Where the last token is kept so a reload keeps the identity; null to skip. */
  storage: Pick<Storage, "getItem" | "setItem"> | null;
  fetchImpl?: (url: string, init?: RequestInit) => Promise<Response>;
}

/**
 * Fetches playground tokens from `POST /demo/token`. Each call sends the last
 * token it got (or the one kept in this tab's sessionStorage), so the Worker
 * renews the same identity and room instead of minting a new visitor.
 */
export function createDemoTokenFetcher(opts: DemoTokenFetcherOptions) {
  const doFetch = opts.fetchImpl ?? ((u, i) => fetch(u, i));
  const read = (): string | null => {
    try {
      return opts.storage?.getItem(DEMO_TOKEN_KEY) ?? null;
    } catch {
      return null;
    }
  };
  let previous = read();

  return async function fetchToken(): Promise<string> {
    const init: RequestInit = { method: "POST" };
    if (previous) {
      init.headers = { "Content-Type": "application/json" };
      init.body = JSON.stringify({ token: previous });
    }
    const res = await doFetch(`${opts.url}/demo/token`, init);
    if (!res.ok) throw new Error(`demo token ${res.status}`);
    const { token } = (await res.json()) as { token: string };
    previous = token;
    try {
      opts.storage?.setItem(DEMO_TOKEN_KEY, token);
    } catch {
      /* storage is a convenience; the in-memory token still renews */
    }
    return token;
  };
}
