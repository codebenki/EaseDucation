import MarkdownIt from "markdown-it";

/**
 * Configured markdown-it instance with common plugins
 * - tables: for GitHub Flavored Markdown tables
 * - breaks: convert \n to <br>
 * - linkify: auto-detect URLs
 * - typographer: smart quotes, dashes, etc.
 */
const md = new MarkdownIt({
  html: false,        // Disable HTML tags for security
  xhtmlOut: false,    // Use HTML5 output
  breaks: true,       // Convert \n to <br>
  linkify: true,      // Auto-detect links
  typographer: true,  // Smart punctuation
  quotes: '""\'\'',   // Smart quote pairs
});

// Enable table plugin (built-in)
md.enable(['table']);

/**
 * Parse markdown string into tokens for custom rendering
 * @param content - Markdown string to parse
 * @returns Array of markdown-it tokens
 */
export function parseMarkdown(content: string) {
  return md.parse(content, {});
}

/**
 * Render markdown to HTML (for debugging or web view fallback)
 * @param content - Markdown string
 * @returns HTML string
 */
export function renderMarkdownToHtml(content: string): string {
  return md.render(content);
}

export { md };