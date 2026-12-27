import React, { forwardRef, useImperativeHandle, useRef, useLayoutEffect } from "react";
import { ScrollView, Text, View, Pressable, useWindowDimensions } from "react-native";
import { ChatMessage } from "@/types/chat";
import { QuizEvaluation } from "@/types/quiz";
import { Rocket } from "lucide-react-native";
import { MarkdownView } from "./markdown-view";

interface MessageListProps {
  messages: ChatMessage[];
  isLoading: boolean;
  colorScheme: "light" | "dark";
  onQuizPress: (quizId: string, evaluation?: QuizEvaluation) => void;
  theme: {
    text: string;
    inputBg: string;
    previewBg: string;
    border: string;
  };
}

interface MessageListRef {
  scrollToEnd: () => void;
}

export const MessageList = forwardRef<MessageListRef, MessageListProps>(
  (
    {
      messages,
      isLoading,
      colorScheme,
      onQuizPress,
      theme,
    }: MessageListProps,
    ref: React.Ref<MessageListRef>
  ) => {
  const scrollViewRef = useRef<any>(null);

  // Animation config with ease-out
  const scrollAnimation = {
    duration: 400,
    easing: "ease-out" as const,
  };

  useImperativeHandle(ref, () => ({
    scrollToEnd: () => {
      scrollViewRef.current?.scrollToEnd({ animated: scrollAnimation });
    },
  }));

  // Auto-scroll to bottom when messages or loading state changes
  // useLayoutEffect fires synchronously after layout, ensuring scrollView is ready
  useLayoutEffect(() => {
    if (scrollViewRef.current) {
      scrollViewRef.current?.scrollToEnd({ animated: scrollAnimation });
    }
  }, [messages.length, isLoading]);

  const isDark = colorScheme === "dark";
  const { width } = useWindowDimensions();
  const isCompact = width < 380;
  const assistantBubbleBg = isDark ? theme.inputBg : theme.previewBg;
  const assistantMetaText = isDark ? "text-zinc-300" : "text-zinc-500";
  const rocketColor = "#ffffff";

  return (
    <ScrollView
      ref={scrollViewRef}
      className={`flex-1 ${isCompact ? "px-3" : "px-4"}`}
      contentContainerStyle={{ flexGrow: 1, paddingVertical: isCompact ? 14 : 20 }}
      keyboardDismissMode="on-drag"
      keyboardShouldPersistTaps="handled"
    >
      {messages.length === 0 ? (
        <Text className={`text-center py-10 opacity-50 ${theme.text}`}>
          Start a conversation
        </Text>
      ) : (
        messages.map((msg) => (
          <View
            key={msg.id}
            className={`mb-4 ${isCompact ? "max-w-[88%]" : "max-w-[85%]"} rounded-2xl p-3 ${
              msg.role === "user"
                ? "self-end bg-blue-600"
                : `self-start ${assistantBubbleBg}`
            }`}
          >
            {/* Message Content */}
            {msg.role === "user" ? (
              <Text className="text-white">{msg.content}</Text>
            ) : (
              <>
                <MarkdownView content={msg.content} colorScheme={colorScheme} theme={theme} />
                {msg.evaluation && (
                  <Text className={`mt-2 text-sm font-semibold ${theme.text}`}>
                    {"\n"}Completed: {msg.evaluation.score} / {msg.evaluation.total} ({msg.evaluation.percentage}%)
                  </Text>
                )}
              </>
            )}

            {/* QUIZ ACTION CARD */}
            {msg.quiz_id && msg.role === "assistant" && (
              <View className="mt-3 border-t border-zinc-500/20 pt-3">
                <Text
                  className={`text-xs font-bold mb-2 ${theme.text} opacity-70`}
                >
                  {msg.evaluation ? "QUIZ COMPLETED - REVIEW YOUR ANSWERS" : "READY TO TEST YOUR KNOWLEDGE?"}
                </Text>
                <Pressable
                  onPress={() => onQuizPress(msg.quiz_id!, msg.evaluation)}
                  className="w-full bg-[#58CC02] active:bg-[#46A302] rounded-xl py-3.5 flex-row items-center justify-center gap-2 border-b-4 border-[#46A302] shadow-sm"
                  style={({ pressed }) => ({
                    backgroundColor: pressed ? "#46A302" : "#58CC02",
                    borderBottomColor: "#46A302",
                    borderBottomWidth: 4,
                    transform: [{ scale: pressed ? 0.98 : 1 }],
                  })}
                >
                  <Text
                    className="text-white font-black tracking-widest text-sm"
                    style={{ color: "#ffffff" }}
                  >
                    {msg.evaluation ? "REVIEW QUIZ" : "START QUIZ"}
                  </Text>
                  <Rocket size={16} color="#ffffff" />
                </Pressable>
              </View>
            )}

            {/* File Attachment Meta */}
            {msg.fileName && (
              <Text
                className={`mt-2 text-[10px] italic opacity-70 ${
                  msg.role === "user" ? "text-white" : assistantMetaText
                }`}
              >
                Attachment: {msg.fileName}
              </Text>
            )}
          </View>
        ))
      )}

      {isLoading && (
        <View className="self-start mb-4">
          <Text className={`text-xs animate-pulse opacity-50 ${theme.text}`}>
            EaseDucation is thinking...
          </Text>
        </View>
      )}
    </ScrollView>
  );
});
