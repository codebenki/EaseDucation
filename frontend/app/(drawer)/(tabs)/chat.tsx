import { ChatInput } from "@/components/chat/chat-input";
import { MessageList } from "@/components/chat/message-list";
import { ThemedView } from "@/components/themed-view";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { getProfileId } from "@/services/supabase.service";
import { sendChatMessage } from "@/services/chat-service"; // Import the service 
import { useHeaderHeight } from "@react-navigation/elements";
import { useRouter, useFocusEffect } from "expo-router";
import React, { useState, useEffect, useCallback } from "react";
import { KeyboardAvoidingView, Platform, Pressable, View } from "react-native"; 
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { supabase } from "@/services/supabase.service";

export interface QuestionReview {
  question_text: string;
  user_answer_idx: number | null;
  user_answer_text: string | null;
  correct_answer_idx: number;
  correct_answer_text: string;
  explanation: string;
  is_correct: boolean;
}

export interface QuizEvaluation {
  evaluation_id: string;
  score: number;
  total: number;
  percentage: number;
  review: QuestionReview[];
}

export type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  quiz_id?: string;
  fileName?: string;
  evaluation?: QuizEvaluation;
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

  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const [isLoading, setIsLoading] = useState(false);
  const [endpoint, setEndpoint] = useState("/chat");

  function handleEndpoint(text: string) {
    setEndpoint(text);
  }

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

  const currentTheme = themeClasses[colorScheme];

  // Fetch evaluations for this thread's quizzes (on every focus)
  useFocusEffect(
    useCallback(() => {
      if (threadId) {
        fetchEvaluations();
      }
    }, [threadId])
  );

  async function fetchEvaluations() {
    try {
      const profileId = await getProfileId();
      const { data, error } = await supabase
        .from("quiz_evaluations")
        .select("*")
        .eq("thread_id", threadId)
        .eq("profiles_id", profileId);

      if (!error && data) {
        // Map evaluations by quiz_id
        const evalMap = new Map<string, QuizEvaluation>();
        data.forEach((evaluation: any) => {
          evalMap.set(evaluation.quiz_id, {
            evaluation_id: evaluation.id,
            score: evaluation.score,
            total: evaluation.total,
            percentage: evaluation.percentage,
            review: evaluation.review_data,
          });
        });

        // Update messages with evaluation data
        setMessages((prev) =>
          prev.map((msg) => {
            if (msg.quiz_id && evalMap.has(msg.quiz_id)) {
              return { ...msg, evaluation: evalMap.get(msg.quiz_id)! };
            }
            return msg;
          })
        );
      }
    } catch (e) {
      console.error("Failed to fetch evaluations:", e);
    }
  }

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
  // router issue. message bubble key issue

  async function handleSendMessage({
    formData,
    message,
    fileName,
  }: {
    formData: FormData;
    message: string;
    fileName?: string;
  }) {
    const isQuizMode = message.toLowerCase().startsWith("/quiz");
    let cleanMessage = isQuizMode
      ? message.replace(/\/quiz\s*/i, "").trim()
      : message;

    if (isQuizMode && !cleanMessage) {
      cleanMessage = "Generate a quiz based on the document.";
    }
    formData.set("message", cleanMessage);

    // 1. UI Update: Add user message
    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: "user",
      content: cleanMessage,
      fileName: fileName,
    };

    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);

    try {
      // 2. Call the Service
      const pId = await getProfileId();
      const result = await sendChatMessage({
        formData,
        profilesId: pId,
        threadId,
        endpoint,
      });

      // 3. UI Update: Add AI message
      const aiMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: result.answer,
        ...(result.quiz_id ? { quiz_id: result.quiz_id } : {}),
      };

      setMessages((prev) => [...prev, aiMessage]);

      // 4. Navigation Logic
      if (threadId == undefined && result.thread_id) {
        setMessages([]);
        router.push({
          pathname: "/(drawer)/(tabs)/thread/[id]",
          params: { id: result.thread_id },
        });
      }
    } catch (error) {
      console.error("Chat Error:", error);
    } finally {
      setIsLoading(false);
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
            onSend={handleSendMessage}
            onChange={(e) => handleEndpoint(e)}
          />
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}