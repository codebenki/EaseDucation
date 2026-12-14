import React from "react";
import { Text, View, ScrollView, Pressable, Platform } from "react-native";
import { parseMarkdown } from "@/utils/markdown";
import { Copy } from "lucide-react-native";
import { TableView } from "./TableView";
import { parseMarkdownTable } from "@/utils/table-parser";

interface MarkdownViewProps {
  content: string;
  colorScheme: "light" | "dark";
  theme: {
    text: string;
    inputBg: string;
    previewBg: string;
    border: string;
  };
}

const isDark = (colorScheme: "light" | "dark") => colorScheme === "dark";

const getCodeBlockBg = (colorScheme: "light" | "dark") =>
  isDark(colorScheme) ? "bg-zinc-800" : "bg-gray-100";
const getCodeBlockBorder = (colorScheme: "light" | "dark") =>
  isDark(colorScheme) ? "border-zinc-700" : "border-gray-200";
const getInlineCodeBg = (colorScheme: "light" | "dark") =>
  isDark(colorScheme) ? "bg-zinc-800" : "bg-gray-100";
const getTableBorder = (colorScheme: "light" | "dark") =>
  isDark(colorScheme) ? "border-zinc-700" : "border-gray-200";
const getTableHeaderBg = (colorScheme: "light" | "dark") =>
  isDark(colorScheme) ? "bg-zinc-800" : "bg-gray-50";
const getBlockquoteBorder = (colorScheme: "light" | "dark") =>
  isDark(colorScheme) ? "border-blue-400" : "border-blue-500";
const getBlockquoteBg = (colorScheme: "light" | "dark") =>
  isDark(colorScheme) ? "bg-blue-900/20" : "bg-blue-50";
const getLinkColor = (colorScheme: "light" | "dark") =>
  isDark(colorScheme) ? "text-blue-400" : "text-blue-600";
const getHrColor = (colorScheme: "light" | "dark") =>
  isDark(colorScheme) ? "border-zinc-700" : "border-gray-200";
const getTextColor = (theme: MarkdownViewProps["theme"], colorScheme: "light" | "dark") =>
  theme.text;

/**
 * Decode common HTML entities that may appear in markdown content
 */
function decodeHtmlEntities(text: string): string {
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
function extractPlainText(tokens: any[]): string {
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

function renderInlineTokens(
  tokens: any[],
  index: number,
  theme: MarkdownViewProps["theme"],
  colorScheme: "light" | "dark"
): React.ReactNode[] {
  const children: React.ReactNode[] = [];

  while (index < tokens.length) {
    const token = tokens[index];

    if (token.type === "inline") {
      children.push(...renderInlineTokens(token.children || [], 0, theme, colorScheme));
    } else if (token.type === "text") {
      children.push(
        <Text key={index} className={getTextColor(theme, colorScheme)}>
          {decodeHtmlEntities(token.content)}
        </Text>
      );
    } else if (token.type === "strong_open") {
      let depth = 1;
      let j = index + 1;
      const boldContent: any[] = [];
      while (j < tokens.length && depth > 0) {
        if (tokens[j].type === "strong_open") depth++;
        else if (tokens[j].type === "strong_close") depth--;
        if (depth > 0) boldContent.push(tokens[j]);
        j++;
      }
      children.push(
        <Text key={index} className={`${getTextColor(theme, colorScheme)} font-bold`}>
          {renderInlineTokens(boldContent, 0, theme, colorScheme)}
        </Text>
      );
      index = j - 1;
    } else if (token.type === "em_open") {
      let depth = 1;
      let j = index + 1;
      const emContent: any[] = [];
      while (j < tokens.length && depth > 0) {
        if (tokens[j].type === "em_open") depth++;
        else if (tokens[j].type === "em_close") depth--;
        if (depth > 0) emContent.push(tokens[j]);
        j++;
      }
      children.push(
        <Text key={index} className={`${getTextColor(theme, colorScheme)} italic`}>
          {renderInlineTokens(emContent, 0, theme, colorScheme)}
        </Text>
      );
      index = j - 1;
    } else if (token.type === "code_inline") {
      children.push(
        <Text
          key={index}
          className={`${getTextColor(theme, colorScheme)} font-mono text-sm px-1.5 py-0.5 rounded ${getInlineCodeBg(colorScheme)}`}
        >
          {token.content}
        </Text>
      );
    } else if (token.type === "link_open") {
      const href = token.attrGet("href") || "";
      let depth = 1;
      let j = index + 1;
      const linkContent: any[] = [];
      while (j < tokens.length && depth > 0) {
        if (tokens[j].type === "link_open") depth++;
        else if (tokens[j].type === "link_close") depth--;
        if (depth > 0) linkContent.push(tokens[j]);
        j++;
      }
      children.push(
        <Pressable
          key={index}
          onPress={() => {
            if (Platform.OS === "web") {
              window.open(href, "_blank");
            } else {
              console.log("Open link:", href);
            }
          }}
        >
          <Text
            className={`${getTextColor(theme, colorScheme)} underline ${getLinkColor(colorScheme)}`}
          >
            {renderInlineTokens(linkContent, 0, theme, colorScheme)}
          </Text>
        </Pressable>
      );
      index = j - 1;
    } else if (token.type === "softbreak" || token.type === "hardbreak") {
      children.push(<Text key={index}>\n</Text>);
    }

    index++;
  }

  return children;
}

function renderBlockToken(
  token: any,
  index: number,
  tokens: any[],
  theme: MarkdownViewProps["theme"],
  colorScheme: "light" | "dark"
): React.ReactNode {
  const textColor = getTextColor(theme, colorScheme);

  switch (token.type) {
    case "heading_open": {
      const level = parseInt(token.tag.slice(1), 10);
      const nextToken = tokens[index + 1];
      const headingText = decodeHtmlEntities(nextToken?.content || "");
      const headingStyles = {
        1: "text-2xl font-bold mb-2 mt-4",
        2: "text-xl font-semibold mb-1.5 mt-3",
        3: "text-lg font-medium mb-1 mt-2",
        4: "text-base font-medium mb-1 mt-2",
        5: "text-sm font-medium mb-1 mt-2",
        6: "text-xs font-medium mb-1 mt-2",
      };
      return (
        <Text key={index} className={`${textColor} ${headingStyles[level as keyof typeof headingStyles] || headingStyles[3]}`}>
          {headingText}
        </Text>
      );
    }

    case "paragraph_open": {
      const nextToken = tokens[index + 1];
      if (nextToken?.type === "inline") {
        return (
          <Text key={index} className={`${textColor} leading-relaxed mb-2`}>
            {renderInlineTokens(nextToken.children || [], 0, theme, colorScheme)}
          </Text>
        );
      }
      return null;
    }

    case "bullet_list_open": {
      const items: any[] = [];
      let j = index + 1;
      let depth = 1;
      while (j < tokens.length && depth > 0) {
        if (tokens[j].type === "bullet_list_open") depth++;
        else if (tokens[j].type === "bullet_list_close") depth--;
        else if (tokens[j].type === "list_item_open" && depth === 1) {
          const inlineToken = tokens[j + 1];
          if (inlineToken?.type === "inline") {
            items.push(inlineToken.children || []);
          }
        }
        j++;
      }
      return (
        <View key={index} className="ml-4 mb-2 space-y-1">
          {items.map((itemChildren, i) => (
            <View key={i} className="flex-row">
              <Text className={`${textColor} mr-2`}>•</Text>
              <Text className={textColor}>
                {renderInlineTokens(itemChildren, 0, theme, colorScheme)}
              </Text>
            </View>
          ))}
        </View>
      );
    }

    case "ordered_list_open": {
      const items: any[] = [];
      let j = index + 1;
      let depth = 1;
      let itemIndex = 1;
      while (j < tokens.length && depth > 0) {
        if (tokens[j].type === "ordered_list_open") depth++;
        else if (tokens[j].type === "ordered_list_close") depth--;
        else if (tokens[j].type === "list_item_open" && depth === 1) {
          const inlineToken = tokens[j + 1];
          if (inlineToken?.type === "inline") {
            items.push({ index: itemIndex++, children: inlineToken.children || [] });
          }
        }
        j++;
      }
      return (
        <View key={index} className="ml-4 mb-2 space-y-1">
          {items.map((item) => (
            <View key={item.index} className="flex-row">
              <Text className={`${textColor} mr-2 w-6`}>{item.index}.</Text>
              <Text className={textColor}>
                {renderInlineTokens(item.children, 0, theme, colorScheme)}
              </Text>
            </View>
          ))}
        </View>
      );
    }

    case "code_block":
    case "fence": {
      const language = token.info?.trim() || "";
      const code = decodeHtmlEntities(token.content);
      return (
        <View key={index} className={`my-3 rounded-lg overflow-hidden ${getCodeBlockBorder(colorScheme)} border ${getCodeBlockBg(colorScheme)}`}>
          {language && (
            <View className="flex-row items-center justify-between px-3 py-1.5 border-b border-zinc-700/50 bg-zinc-900/50">
              <Text className="text-xs font-mono text-zinc-400">{language}</Text>
              <Pressable
                onPress={() => {
                  if (Platform.OS === "web") {
                    navigator.clipboard.writeText(code);
                  }
                }}
                className="flex-row items-center gap-1 px-2 py-1 rounded text-xs text-zinc-400 hover:text-white"
              >
                <Copy size={12} color="#71717a" />
                <Text>Copy</Text>
              </Pressable>
            </View>
          )}
          <ScrollView horizontal={true} showsHorizontalScrollIndicator={false} className="p-3">
            <Text
              className={`${textColor} font-mono text-sm whitespace-pre leading-relaxed`}
              numberOfLines={0}
            >
              {code}
            </Text>
          </ScrollView>
        </View>
      );
    }

    case "table_open": {
      // Extract headers and rows as plain strings from tokens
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
              <Text key={`section-${rowIndex}`} className={`${textColor} leading-relaxed mb-2`}>
                <Text className={`${textColor} font-semibold`}>{decodeHtmlEntities(key)}</Text>
                <Text className={`${textColor}`}> \u2014 </Text>
                <Text className={`${textColor}`}>{decodeHtmlEntities(value)}</Text>
              </Text>
            );
          }
        });
        return <View key={index} className="my-2">{essayBlocks}</View>;
      }

      // Render as proper table using TableView component
      if (headers.length > 0 && rows.length > 0) {
        return (
          <TableView
            key={index}
            data={{ headers, rows }}
            colorScheme={colorScheme}
            theme={theme}
          />
        );
      }

      return null;
    }

    case "blockquote_open": {
      const items: any[] = [];
      let j = index + 1;
      let depth = 1;
      while (j < tokens.length && depth > 0) {
        if (tokens[j].type === "blockquote_open") depth++;
        else if (tokens[j].type === "blockquote_close") depth--;
        else if (tokens[j].type === "inline" && depth === 1) {
          items.push(tokens[j].children || []);
        }
        j++;
      }
      return (
        <View key={index} className={`my-3 pl-3 border-l-4 ${getBlockquoteBorder(colorScheme)} ${getBlockquoteBg(colorScheme)} rounded-r-lg`}>
          {items.map((itemChildren, i) => (
            <Text key={i} className={`${textColor} italic leading-relaxed`}>
              {renderInlineTokens(itemChildren, 0, theme, colorScheme)}
            </Text>
          ))}
        </View>
      );
    }

    case "hr":
      return (
        <View key={index} className={`my-4 border-t ${getHrColor(colorScheme)}`} />
      );

    default:
      return null;
  }
}

export function MarkdownView({ content, colorScheme, theme }: MarkdownViewProps) {
  if (!content?.trim()) {
    return null;
  }

  const tokens = parseMarkdown(content);
  const renderedBlocks: React.ReactNode[] = [];

  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];
    const rendered = renderBlockToken(token, i, tokens, theme, colorScheme);
    if (rendered) {
      renderedBlocks.push(rendered);
    }
  }

  return <View className="w-full">{renderedBlocks}</View>;
}