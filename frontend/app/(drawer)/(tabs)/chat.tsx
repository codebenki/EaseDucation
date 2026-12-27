import { ChatInput } from "@/components/chat/chat-input";
import { MessageList } from "@/components/chat/message-list";
import { useChat } from "@/hooks/use-chat";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { ChatMessage } from "@/types/chat";
import { QuizEvaluation } from "@/types/quiz";
import { useHeaderHeight } from "@react-navigation/elements";
import { useRouter } from "expo-router";
import React from "react";
import { KeyboardAvoidingView, Platform, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const themeClasses = {
  light: {
    container: "bg-white",
    text: "text-black",
    inputBg: "bg-gray-100",
    border: "border-gray-200",
    previewBg: "bg-gray-50",
  },
  dark: {
    container: "bg-zinc-950",
    text: "text-white",
    inputBg: "bg-zinc-900",
    border: "border-zinc-800",
    previewBg: "bg-zinc-900/50",
  },
};

interface ChatProps {
  initialMessages?: ChatMessage[];
  threadId?: string;
}

export default function Chat({ initialMessages = [], threadId }: ChatProps) {
  const colorScheme = useColorScheme() ?? "light";
  const headerHeight = useHeaderHeight();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { messages, isLoading, setEndpoint, sendMessage } = useChat(initialMessages, threadId);

  const currentTheme = themeClasses[colorScheme];

  async function handleQuizPress(quiz_id: string, evaluation?: QuizEvaluation) {
    if (evaluation) {
      // Review mode - navigate with review params
      router.push({
        pathname: "/(drawer)/(tabs)/quiz/[id]",
        params: {
          id: quiz_id,
          thread_id: threadId,
          review: "true",
          evaluation_id: evaluation.evaluation_id,
        },
      });
    } else {
      // Start quiz mode
      router.push({
        pathname: "/(drawer)/(tabs)/quiz/[id]",
        params: {
          id: quiz_id,
          thread_id: threadId,
        },
      });
    }
  }

  return (
    <View className={`flex-1 ${currentTheme.container}`}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
        keyboardVerticalOffset={
          Platform.OS === "ios" ? headerHeight : insets.top
        }
      >
        <MessageList
          messages={messages}
          isLoading={isLoading}
          colorScheme={colorScheme}
          theme={currentTheme}
          onQuizPress={handleQuizPress}
        />

        <View style={{ paddingBottom: Math.max(insets.bottom, 8) }}>
          <ChatInput
            theme={currentTheme}
            colorScheme={colorScheme}
            onSend={sendMessage}
            onChange={setEndpoint}
          />
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}
