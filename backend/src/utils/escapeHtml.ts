const HTML_ESCAPES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

/**
 * Escapes user-controlled values before they're interpolated into an HTML
 * email string. Without this, a customer submitting a contact form or bulk
 * quote request with `<img src=x onerror=...>` in the message field gets
 * that markup embedded raw in the HTML email staff receive.
 */
export const escapeHtml = (value: string): string =>
  value.replace(/[&<>"']/g, (char) => HTML_ESCAPES[char]);
