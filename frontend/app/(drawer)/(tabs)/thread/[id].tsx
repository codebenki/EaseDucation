import { supabase } from "@/services/supabase.service";
import Chat from "../chat";
import { useEffect, useState } from "react";
import { useLocalSearchParams } from "expo-router";
import { Loader } from "lucide-react-native";
import { View, useColorScheme } from "react-native";

interface Message {
  id: string;
  role: string;
  content: string;
}

export default function Thread() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colorScheme = useColorScheme() ?? "light";
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(Boolean(id));

  useEffect(() => {
    const fetchThreads = async () => {
      setIsLoading(true);
      try {
        const { data, error } = await supabase
          .from("chat_messages")
          .select("id, role, content")
          .eq("thread_id", id)
          .order("created_at", { ascending: true });
        if (error) throw error;
        if (data) setMessages(data as Message[]);
      } catch (error) {
        console.error("Failed to fetch thread messages:", error);
      } finally {
        setIsLoading(false);
      }
    };
    if (id) fetchThreads();
  }, [id]);

  if (isLoading)
    return (
      <View
        className={`flex-1 items-center justify-center ${
          colorScheme === "dark" ? "bg-zinc-950" : "bg-white"
        }`}
      >
        <Loader size={60} color={colorScheme === "dark" ? "#a1a1aa" : "#71717a"} />
      </View>
    );

  return (
    <Chat
      key={id}
      initialMessages={messages as []}
      threadId={id}
    />
  );
}
