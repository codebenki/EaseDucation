/**
 * Simple markdown table parser
 * Extracts table data from markdown pipe syntax
 */

export interface TableData {
  headers: string[];
  rows: string[][];
}

/**
 * Parse a markdown table from a string
 * Handles basic pipe tables with optional header separator
 */
export function parseMarkdownTable(markdown: string): TableData | null {
  const lines = markdown.trim().split('\n');
  const tableLines = lines.filter(line => line.trim().startsWith('|') && line.trim().endsWith('|'));
  
  if (tableLines.length < 2) return null;

  // Parse header row
  const headerLine = tableLines[0];
  const headers = parseTableRow(headerLine);
  
  if (headers.length === 0) return null;

  // Check for separator row (|---|---|)
  const secondLine = tableLines[1];
  const isSeparator = /^\|[\s\-:|]+\|$/.test(secondLine.trim());
  
  const dataStartIndex = isSeparator ? 2 : 1;
  
  // Parse data rows
  const rows: string[][] = [];
  for (let i = dataStartIndex; i < tableLines.length; i++) {
    const row = parseTableRow(tableLines[i]);
    if (row.length === headers.length) {
      rows.push(row);
    }
  }

  return { headers, rows };
}

/**
 * Parse a single table row (pipe-separated)
 */
function parseTableRow(line: string): string[] {
  // Remove leading/trailing pipes and split
  const trimmed = line.trim();
  if (!trimmed.startsWith('|') || !trimmed.endsWith('|')) return [];
  
  const content = trimmed.slice(1, -1);
  return content.split('|').map(cell => cell.trim());
}

/**
 * Check if a markdown string contains a table
 */
export function hasMarkdownTable(markdown: string): boolean {
  const lines = markdown.trim().split('\n');
  const pipeLines = lines.filter(line => line.trim().startsWith('|') && line.trim().endsWith('|'));
  return pipeLines.length >= 2;
}