import React from "react";
import { Text, View } from "react-native";
import { ChatTheme, ColorScheme } from "@/types/chat";
import { decodeHtmlEntities } from "@/utils/markdown-text";
import { CodeBlock } from "./code-block";
import { extractTable, MarkdownTable } from "./markdown-table";
import { renderInlineTokens } from "./render-inline";
import { getBlockquoteBg, getBlockquoteBorder, getHrColor } from "./styles";

const HEADING_STYLES = {
  1: "text-2xl font-bold mb-2 mt-4",
  2: "text-xl font-semibold mb-1.5 mt-3",
  3: "text-lg font-medium mb-1 mt-2",
  4: "text-base font-medium mb-1 mt-2",
  5: "text-sm font-medium mb-1 mt-2",
  6: "text-xs font-medium mb-1 mt-2",
};

export function renderBlockToken(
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
