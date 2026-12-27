import React from "react";
import { Platform, Pressable, Text } from "react-native";
import { ChatTheme, ColorScheme } from "@/types/chat";
import { decodeHtmlEntities } from "@/utils/markdown-text";
import { getInlineCodeBg, getLinkColor } from "./styles";

/**
 * Collect the tokens between `<kind>_open` at `start` and its matching `<kind>_close`.
 * `end` is the index of the closing token.
 */
export function collectUntilClose(tokens: any[], start: number, kind: string) {
  const content: any[] = [];
  let depth = 1;
  let j = start + 1;
  while (j < tokens.length && depth > 0) {
    if (tokens[j].type === `${kind}_open`) depth++;
    else if (tokens[j].type === `${kind}_close`) depth--;
    if (depth > 0) content.push(tokens[j]);
    j++;
  }
  return { content, end: j - 1 };
}

export function renderInlineTokens(
  tokens: any[],
  index: number,
  theme: ChatTheme,
  colorScheme: ColorScheme
): React.ReactNode[] {
  const children: React.ReactNode[] = [];

  while (index < tokens.length) {
    const token = tokens[index];

    if (token.type === "inline") {
      children.push(...renderInlineTokens(token.children || [], 0, theme, colorScheme));
    } else if (token.type === "text") {
      children.push(
        <Text key={index} className={theme.text}>
          {decodeHtmlEntities(token.content)}
        </Text>
      );
    } else if (token.type === "strong_open") {
      const { content, end } = collectUntilClose(tokens, index, "strong");
      children.push(
        <Text key={index} className={`${theme.text} font-bold`}>
          {renderInlineTokens(content, 0, theme, colorScheme)}
        </Text>
      );
      index = end;
    } else if (token.type === "em_open") {
      const { content, end } = collectUntilClose(tokens, index, "em");
      children.push(
        <Text key={index} className={`${theme.text} italic`}>
          {renderInlineTokens(content, 0, theme, colorScheme)}
        </Text>
      );
      index = end;
    } else if (token.type === "code_inline") {
      children.push(
        <Text
          key={index}
          className={`${theme.text} font-mono text-sm px-1.5 py-0.5 rounded ${getInlineCodeBg(colorScheme)}`}
        >
          {token.content}
        </Text>
      );
    } else if (token.type === "link_open") {
      const href = token.attrGet("href") || "";
      const { content, end } = collectUntilClose(tokens, index, "link");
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
            className={`${theme.text} underline ${getLinkColor(colorScheme)}`}
          >
            {renderInlineTokens(content, 0, theme, colorScheme)}
          </Text>
        </Pressable>
      );
      index = end;
    } else if (token.type === "softbreak" || token.type === "hardbreak") {
      children.push(<Text key={index}>{"\n"}</Text>);
    }

    index++;
  }

  return children;
}
