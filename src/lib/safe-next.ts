/**
 * Only same origin paths may be used as a post sign in destination.
 * Rejects absolute URLs, protocol relative paths, backslash tricks and
 * control characters that a browser could normalise into another origin.
 */
export function safeNext(value: string | string[] | undefined): string {
  const raw = Array.isArray(value) ? value[0] : value;

  if (!raw || !raw.startsWith("/")) return "/overview";
  if (raw.startsWith("//") || raw.startsWith("/\\")) return "/overview";
  if (/[\u0000-\u001f]/.test(raw)) return "/overview";

  return raw;
}
