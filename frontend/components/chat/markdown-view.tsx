import React from "react";
import { View } from "react-native";
import { ChatTheme, ColorScheme } from "@/types/chat";
import { parseMarkdown } from "@/utils/markdown";
import { renderBlockToken } from "./markdown/render-block";

interface MarkdownViewProps {
  content: string;
  colorScheme: ColorScheme;
  theme: ChatTheme;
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
