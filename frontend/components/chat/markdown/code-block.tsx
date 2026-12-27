import React from "react";
import { Platform, Pressable, ScrollView, Text, View } from "react-native";
import { Copy } from "lucide-react-native";
import { ChatTheme, ColorScheme } from "@/types/chat";
import { getCodeBlockBg, getCodeBlockBorder } from "./styles";

interface CodeBlockProps {
  code: string;
  language: string;
  colorScheme: ColorScheme;
  theme: ChatTheme;
}

export function CodeBlock({ code, language, colorScheme, theme }: CodeBlockProps) {
  return (
    <View className={`my-3 rounded-lg overflow-hidden ${getCodeBlockBorder(colorScheme)} border ${getCodeBlockBg(colorScheme)}`}>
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
          className={`${theme.text} font-mono text-sm whitespace-pre leading-relaxed`}
          numberOfLines={0}
        >
          {code}
        </Text>
      </ScrollView>
    </View>
  );
}
