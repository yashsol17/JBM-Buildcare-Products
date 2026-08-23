import { ROLE_REDIRECT } from "../constants/auth.constantss";

type Role = keyof typeof ROLE_REDIRECT;

/**
 * Resolves where to send someone after they sign in or sign up.
 *
 * Pages that require an account link to `/login?next=<path>` so the visitor
 * gets back to whatever they were trying to do — adding to cart, checking out,
 * requesting a bulk quote — instead of being dumped on a generic landing page.
 *
 * `next` comes from the URL, so it is attacker-controllable and is treated as
 * untrusted: only a same-site absolute path is accepted. Anything else falls
 * back to the role's default page. Without this check
 * `/login?next=https://evil.example` would turn the sign-in form into an open
 * redirect — a convincing phishing hop, since the victim really did start on
 * the genuine site.
 */
export const resolveNext = (
  next: string | null | undefined,
  role: Role
): string => {
  const fallback = ROLE_REDIRECT[role];

  if (!next) return fallback;

  // Must be a root-relative path. Rejects "https://evil.example",
  // "//evil.example" (protocol-relative), and "javascript:..." alike.
  if (!next.startsWith("/") || next.startsWith("//")) return fallback;

  // Backslashes are normalised to "/" by some browsers, so "/\evil.example"
  // can escape the origin the same way a protocol-relative URL does.
  if (next.includes("\\")) return fallback;

  return next;
};

/** Appends a validated `next` onto an auth URL, e.g. /register or /verify-email. */
export const withNext = (url: string, next: string | null | undefined): string => {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.includes("\\")) {
    return url;
  }

  return `${url}${url.includes("?") ? "&" : "?"}next=${encodeURIComponent(next)}`;
};
