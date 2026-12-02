import { useEffect, useState } from "react";
import { View, Text, Pressable, ActivityIndicator, ScrollView, useColorScheme } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { supabase } from "@/services/supabase.service";
import { sendQuiz } from "@/services/chat-service";
import { cn } from "@/constants/utils";

export default function QuizSession() {
  const { id, thread_id } = useLocalSearchParams<{
    id: string;
    thread_id: string;
  }>();
  const router = useRouter();
  const colorScheme = useColorScheme() ?? "light";
  const isDark = colorScheme === "dark";

  const colors = {
    bg: isDark ? "#000000" : "#ffffff",
    card: isDark ? "#ffffff" : "#000000",
    text: isDark ? "#ffffff" : "#000000",
    cardText: isDark ? "#000000" : "#ffffff",
    subtext: isDark ? "#a1a1aa" : "#555555",
    border: isDark ? "#3f3f46" : "#e4e4e7",
    selectedBg: "#2563eb",
    selectedText: "#ffffff",
    selectedBorder: "#1d4ed8",
  };

  const [quiz, setQuiz] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  const [result, setResult] = useState<any>(null);

  useEffect(() => {
    fetchQuiz();
  }, [id]);

  async function fetchQuiz() {
    const { data, error } = await supabase
      .from("questionnaires")
      .select("*, questions(*)")
      .eq("id", id)
      .single();

    if (!error) {
      setQuiz(data);
      setAnswers(new Array(data.questions.length).fill(null));
    }
    setLoading(false);
  }

  const handleAnswer = (idx: number) => {
    const newAnswers = [...answers];
    newAnswers[currentIndex] = idx;
    setAnswers(newAnswers);
  };

  const submitQuiz = async () => {
    setSubmitting(true);
    try {
      const response = await sendQuiz(answers, id);
      const data = await response.json();
      setResult(data);
    } catch (e) {
      console.error("Evaluation failed", e);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading)
    return (
      <View className={cn("flex-1 justify-center items-center", isDark ? "bg-zinc-950" : "bg-white")}>
        <ActivityIndicator size="large" color={isDark ? "#ffffff" : "#111111"} />
      </View>
    );

  if (!quiz)
    return (
      <View className={cn("flex-1 justify-center items-center", isDark ? "bg-zinc-950" : "bg-white")}>
        <Text className={cn("text-base", isDark ? "text-white" : "text-zinc-900")}>Quiz not found.</Text>
      </View>
    );

  // RESULT SCREEN
  if (result !== null) {
    return (
      <View
        className={cn(
          "flex-1 justify-center items-center p-6",
          isDark ? "bg-zinc-950" : "bg-white"
        )}
        key={id}
      >
        <View
          className={cn(
            "w-full max-w-[400px] p-6 rounded-2xl border items-center gap-3",
            isDark ? "bg-zinc-900 border-zinc-800" : "bg-zinc-50 border-zinc-200"
          )}
        >
          <Text className={cn("text-2xl font-bold text-center", isDark ? "text-white" : "text-zinc-900")}>
            Quiz Complete! 🎉
          </Text>
          <Text className={cn("text-lg", isDark ? "text-zinc-300" : "text-zinc-600")}>
            Score: {result.score} / {result.total}
          </Text>
          <Text className={cn("text-lg font-semibold", isDark ? "text-blue-400" : "text-blue-600")}>
            Percentage: {result.percentage}%
          </Text>
          <Pressable
            onPress={() =>
              router.replace(`/(drawer)/(tabs)/thread/${thread_id}`) as any
            }
            className="w-full mt-2 active:opacity-80"
          >
            <View className="w-full bg-blue-600 px-6 py-4 rounded-xl items-center justify-center">
              <Text className="text-white font-semibold text-base text-center">
                Return to Chat
              </Text>
            </View>
          </Pressable>
        </View>
      </View>
    );
  }

  const question = quiz.questions[currentIndex];
  const isLastQuestion = currentIndex === quiz.questions.length - 1;

  return (
    <View style={{ flex: 1, padding: 24, backgroundColor: colors.bg }} key={id}>
      <View>
        {/* Progress */}
        <Text style={{ fontSize: 12, color: colors.subtext, marginBottom: 4 }}>
          Question {currentIndex + 1} of {quiz.questions.length}
        </Text>

        {/* Quiz Title */}
        <Text
          style={{
            fontSize: 20,
            fontWeight: "bold",
            color: colors.text,
            marginBottom: 20,
          }}
        >
          {quiz.title}
        </Text>

        {/* Question */}
        <Text
          style={{
            fontSize: 24,
            fontWeight: "700",
            color: colors.text,
            marginBottom: 24,
            lineHeight: 32,
          }}
        >
          {question.question_text}
        </Text>

        {/* Options */}
        <View style={{ gap: 18, marginBottom: 24 }}>
          {question.options.map((opt: string, idx: number) => {
            const isSelected = answers[currentIndex] === idx;
            return (
              <Pressable
                key={idx}
                onPress={() => handleAnswer(idx)}
                style={{ opacity: 1 }}
                className="active:opacity-80"
              >
                <View
                  style={{
                    padding: 20,
                    borderRadius: 16,
                    borderWidth: 2,
                    borderColor: isSelected ? colors.selectedBorder : colors.border,
                    backgroundColor: isSelected ? colors.selectedBg : colors.card,
                    alignItems: "center",
                    justifyContent: "center",
                    minHeight: 68,
                    shadowColor: "#000",
                    shadowOffset: { width: 0, height: 1 },
                    shadowOpacity: 0.2,
                    shadowRadius: 3,
                    elevation: 3,
                  }}
                >
                  <Text
                    style={{
                      color: isSelected ? colors.selectedText : colors.cardText,
                      fontWeight: isSelected ? "700" : "500",
                      fontSize: 20,
                      textAlign: "center",
                    }}
                  >
                    {opt}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* Navigation / Submit */}
      {answers[currentIndex] !== null && (
        <Pressable
          onPress={isLastQuestion ? submitQuiz : () => setCurrentIndex(currentIndex + 1)}
          disabled={submitting}
          className="mt-3 active:opacity-80"
        >
          <View
            style={{
              padding: 16,
              borderRadius: 12,
              alignItems: "center",
              backgroundColor: submitting ? colors.border : "#16a34a",
            }}
          >
            {submitting ? (
              <ActivityIndicator color="#ffffff" />
            ) : (
              <Text style={{ color: "#ffffff", fontWeight: "700", fontSize: 15 }}>
                {isLastQuestion ? "Submit Quiz" : "Next Question →"}
              </Text>
            )}
          </View>
        </Pressable>
      )}
    </View>
  );
}
