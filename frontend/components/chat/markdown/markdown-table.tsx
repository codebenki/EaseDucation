import React from "react";
import { Text, View } from "react-native";
import { ChatTheme, ColorScheme } from "@/types/chat";
import { decodeHtmlEntities, extractPlainText } from "@/utils/markdown-text";
import { TableData } from "@/utils/table-parser";
import { TableView } from "./table-view";

/**
 * Extract headers and rows as plain strings from the tokens after `table_open`
 */
export function extractTable(tokens: any[], index: number): TableData {
  const headers: string[] = [];
  const rows: string[][] = [];
  let j = index + 1;
  let depth = 1;
  let currentRow: string[] = [];
  let isHeader = true;

  while (j < tokens.length && depth > 0) {
    const t = tokens[j];
    if (t.type === "table_open") depth++;
    else if (t.type === "table_close") depth--;
    else if (t.type === "thead_open") isHeader = true;
    else if (t.type === "thead_close") isHeader = false;
    else if (t.type === "tbody_open") isHeader = false;
    else if (t.type === "tr_open") currentRow = [];
    else if (t.type === "tr_close") {
      if (isHeader && currentRow.length > 0) {
        headers.push(...currentRow);
      } else if (currentRow.length > 0) {
        rows.push([...currentRow]);
      }
    }
    else if (t.type === "th_open" || t.type === "td_open") {
      // Get the inline token content
      const inlineToken = tokens[j + 1];
      const cellText = inlineToken?.type === "inline" 
        ? extractPlainText(inlineToken.children || [])
        : "";
      currentRow.push(cellText);
    }
    j++;
  }

  return { headers, rows };
}

interface MarkdownTableProps {
  data: TableData;
  colorScheme: ColorScheme;
  theme: ChatTheme;
}

export function MarkdownTable({ data, colorScheme, theme }: MarkdownTableProps) {
  const { headers, rows } = data;

  // Detect "Section / What's Inside" pattern - render as key-value list
  const isSectionPattern = headers.length === 2 &&
    headers[0].toLowerCase().trim() === "section" &&
    headers[1].toLowerCase().trim() === "what's inside";

  if (isSectionPattern) {
    // Render as clean key-value paragraphs
    const essayBlocks: React.ReactNode[] = [];
    rows.forEach((row, rowIndex) => {
      const [key, value] = row;
      if (key && value) {
        essayBlocks.push(
          <Text key={`section-${rowIndex}`} className={`${theme.text} leading-relaxed mb-2`}>
            <Text className={`${theme.text} font-semibold`}>{decodeHtmlEntities(key)}</Text>
            <Text className={`${theme.text}`}> \u2014 </Text>
            <Text className={`${theme.text}`}>{decodeHtmlEntities(value)}</Text>
          </Text>
        );
      }
    });
    return <View className="my-2">{essayBlocks}</View>;
  }

  // Render as proper table using TableView component
  if (headers.length > 0 && rows.length > 0) {
    return (
      <TableView
        data={{ headers, rows }}
        colorScheme={colorScheme}
        theme={theme}
      />
    );
  }

  return null;
}
