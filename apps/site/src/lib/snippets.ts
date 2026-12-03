/** The three How-it-works snippets, as highlighted HTML. */

const esc = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ]!,
  );

// Token classes: k keyword/attribute, s string, c comment, t tag.
const k = (s: string) => `<span class="k">${esc(s)}</span>`;
const str = (s: string) => `<span class="s">${esc(s)}</span>`;
const c = (s: string) => `<span class="c">${esc(s)}</span>`;
const t = (s: string) => `<span class="t">${esc(s)}</span>`;

export function loadSnippet(parrotUrl: string): string {
  return [
    c("<!-- in your page -->"),
    `${t("<script")} ${k("type")}=${str('"module"')}`,
    `  ${k("src")}=${str(`"${parrotUrl}/v1/parrot.js"`)}${t("></script>")}`,
  ].join("\n");
}

/** Valid for the server: `iat` is set and the token lives two minutes. */
export function tokenSnippet(): string {
  return [
    `${k("const")} token = ${k("await new")} SignJWT({`,
    `  room: ${str('"match-42"')},`,
    `  nick: ${str('"Ana"')},`,
    `  color: ${str('"#e4574a"')},`,
    `})`,
    `  .setProtectedHeader({ alg: ${str('"HS256"')} })`,
    `  .setIssuer(${str('"your-tenant"')})`,
    `  .setSubject(${str('"user-123"')})`,
    `  .setIssuedAt()`,
    `  .setExpirationTime(${str('"2m"')})`,
    `  .sign(secret);`,
  ].join("\n");
}

export function placeSnippet(): string {
  return [
    `${t("<parrot-chat")} ${k("token")}=${str('"eyJhbGciOi…"')} ${k("open")}${t("></parrot-chat>")}`,
    "",
    c("<!-- in your header -->"),
    t("<parrot-unread-badge></parrot-unread-badge>"),
    t("<parrot-presence></parrot-presence>"),
  ].join("\n");
}
