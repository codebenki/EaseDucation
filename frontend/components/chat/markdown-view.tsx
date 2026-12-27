import React from "react";
import { View } from "react-native";
import { ChatTheme, ColorScheme } from "@/types/chat";
import { parseMarkdown } from "@/utils/markdown";
import { renderBlocks } from "./markdown/render-block";

interface MarkdownViewProps {
  content: string;
  colorScheme: ColorScheme;
  theme: ChatTheme;
}

export function MarkdownView({ content, colorScheme, theme }: MarkdownViewProps) {
  if (!content?.trim()) {
    return null;
  }

  return (
    <View className="w-full">{renderBlocks(parseMarkdown(content), theme, colorScheme)}</View>
  );
}
