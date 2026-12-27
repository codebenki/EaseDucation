import React from "react";
import { Text, View } from "react-native";
import { ChatTheme, ColorScheme } from "@/types/chat";
import { decodeHtmlEntities } from "@/utils/markdown-text";
import { CodeBlock } from "./code-block";
import { extractTable, MarkdownTable } from "./markdown-table";
import { collectUntilClose, renderInlineTokens } from "./render-inline";
import { getBlockquoteBg, getBlockquoteBorder, getHrColor } from "./styles";

const HEADING_STYLES = {
  1: "text-2xl font-bold mb-2 mt-4",
  2: "text-xl font-semibold mb-1.5 mt-3",
  3: "text-lg font-medium mb-1 mt-2",
  4: "text-base font-medium mb-1 mt-2",
  5: "text-sm font-medium mb-1 mt-2",
  6: "text-xs font-medium mb-1 mt-2",
};

/**
 * Render a list of block tokens. Lists and blockquotes render their own
 * contents, so their inner tokens are skipped here.
 */
export function renderBlocks(
  tokens: any[],
  theme: ChatTheme,
  colorScheme: ColorScheme
): React.ReactNode[] {
  const blocks: React.ReactNode[] = [];

  for (let i = 0; i < tokens.length; i++) {
    const container = tokens[i].type.match(/^(bullet_list|ordered_list|blockquote)_open$/);
    if (container) {
      const { content, end } = collectUntilClose(tokens, i, container[1]);
      blocks.push(
        container[1] === "blockquote"
          ? renderBlockquote(content, i, theme, colorScheme)
          : renderList(tokens[i], content, i, theme, colorScheme)
      );
      i = end;
    } else {
      const rendered = renderBlockToken(tokens[i], i, tokens, theme, colorScheme);
      if (rendered) blocks.push(rendered);
    }
  }

  return blocks;
}

function renderList(
  listToken: any,
  content: any[],
  key: number,
  theme: ChatTheme,
  colorScheme: ColorScheme
) {
  const items: any[][] = [];
  for (let i = 0; i < content.length; i++) {
    const item = collectUntilClose(content, i, "list_item");
    items.push(item.content);
    i = item.end;
  }
  const isOrdered = listToken.type === "ordered_list_open";
  const start = Number(listToken.attrGet("start") ?? 1);

  return (
    <View key={key} className="ml-4 mb-2 gap-1">
      {items.map((item, i) => (
        <View key={i} className="flex-row">
          <Text className={`${theme.text} leading-relaxed mr-2 ${isOrdered ? "min-w-6" : ""}`}>
            {isOrdered ? `${start + i}.` : "•"}
          </Text>
          <View className="shrink">{renderBlocks(item, theme, colorScheme)}</View>
        </View>
      ))}
    </View>
  );
}

function renderBlockquote(content: any[], key: number, theme: ChatTheme, colorScheme: ColorScheme) {
  return (
    <View key={key} className={`my-3 pl-3 border-l-4 ${getBlockquoteBorder(colorScheme)} ${getBlockquoteBg(colorScheme)} rounded-r-lg`}>
      {renderBlocks(content, { ...theme, text: `${theme.text} italic` }, colorScheme)}
    </View>
  );
}

function renderBlockToken(
  token: any,
  index: number,
  tokens: any[],
  theme: ChatTheme,
  colorScheme: ColorScheme
): React.ReactNode {
  const textColor = theme.text;

  switch (token.type) {
    case "heading_open": {
      const level = parseInt(token.tag.slice(1), 10);
      const nextToken = tokens[index + 1];
      const headingText = decodeHtmlEntities(nextToken?.content || "");
      return (
        <Text key={index} className={`${textColor} ${HEADING_STYLES[level as keyof typeof HEADING_STYLES] || HEADING_STYLES[3]}`}>
          {headingText}
        </Text>
      );
    }

    case "paragraph_open": {
      const nextToken = tokens[index + 1];
      if (nextToken?.type === "inline") {
        return (
          <Text key={index} className={`${textColor} leading-relaxed ${token.hidden ? "" : "mb-2"}`}>
            {renderInlineTokens(nextToken.children || [], 0, theme, colorScheme)}
          </Text>
        );
      }
      return null;
    }

    case "code_block":
    case "fence": {
      const language = token.info?.trim() || "";
      const code = decodeHtmlEntities(token.content);
      return (
        <CodeBlock key={index} code={code} language={language} colorScheme={colorScheme} theme={theme} />
      );
    }

    case "table_open": {
      return (
        <MarkdownTable
          key={index}
          data={extractTable(tokens, index)}
          colorScheme={colorScheme}
          theme={theme}
        />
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
