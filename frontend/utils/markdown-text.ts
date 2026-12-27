/**
 * Decode common HTML entities that may appear in markdown content
 */
export function decodeHtmlEntities(text: string): string {
  return text
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/&mdash;/g, "—")
    .replace(/&ndash;/g, "–")
    .replace(/&lsquo;/g, "'")
    .replace(/&rsquo;/g, "'")
    .replace(/&ldquo;/g, '"')
    .replace(/&rdquo;/g, '"')
    .replace(/<br\s*\/?>/gi, "\n");
}

/**
 * Extract plain text from inline tokens (for table cells)
 */
export function extractPlainText(tokens: any[]): string {
  let text = "";
  for (const token of tokens) {
    if (token.type === "text") {
      text += decodeHtmlEntities(token.content);
    } else if (token.type === "inline" && token.children) {
      text += extractPlainText(token.children);
    } else if (["strong_open", "em_open", "code_inline", "link_open"].includes(token.type)) {
      // Skip formatting tokens, their content is in children
    } else if (token.content) {
      text += decodeHtmlEntities(token.content);
    }
  }
  return text;
}
