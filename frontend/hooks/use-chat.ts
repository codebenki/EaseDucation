import { sendChatMessage } from "@/services/chat-service";
import { fetchThreadEvaluations } from "@/services/review-service";
import { ChatMessage } from "@/types/chat";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";

/** Message state for a chat thread: sending, and attaching quiz results. */
export function useChat(initialMessages: ChatMessage[], threadId?: string) {
  const router = useRouter();
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const [isLoading, setIsLoading] = useState(false);
  const [endpoint, setEndpoint] = useState("/chat");

  // Fetch evaluations for this thread's quizzes (on every focus)
  useFocusEffect(
    useCallback(() => {
      if (threadId) {
        loadEvaluations(threadId);
      }
    }, [threadId])
  );

  async function loadEvaluations(threadId: string) {
    try {
      const evaluations = await fetchThreadEvaluations(threadId);
      setMessages((prev) =>
        prev.map((msg) => {
          const evaluation = msg.quiz_id && evaluations.get(msg.quiz_id);
          return evaluation ? { ...msg, evaluation } : msg;
        })
      );
    } catch (e) {
      console.error("Failed to fetch evaluations:", e);
    }
  }

  async function sendMessage({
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
      const result = await sendChatMessage({
        formData,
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

  return { messages, isLoading, setEndpoint, sendMessage };
}
