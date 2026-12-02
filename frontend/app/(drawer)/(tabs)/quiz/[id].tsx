import { useEffect, useState } from "react";
import { View, Text, Pressable, ActivityIndicator, useColorScheme } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { supabase } from "@/services/supabase.service";
import { sendQuiz } from "@/services/chat-service";

export default function QuizSession() {
  const { id, thread_id } = useLocalSearchParams<{
    id: string;
    thread_id: string;
  }>();
  const router = useRouter();
  const colorScheme = useColorScheme() ?? "light";
  const isDark = colorScheme === "dark";

  const colors = {
    bg: isDark ? "#0a0a0a" : "#ffffff",
    card: isDark ? "#1a1a1a" : "#f8f9fa",
    text: isDark ? "#f4f4f5" : "#111111",
    subtext: isDark ? "#a1a1aa" : "#555555",
    border: isDark ? "#3f3f46" : "#e4e4e7",
    selectedBg: isDark ? "#1e3a5f" : "#eff6ff",
    selectedBorder: isDark ? "#3b82f6" : "#2563eb",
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
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: colors.bg }}>
        <ActivityIndicator size="large" color={isDark ? "#ffffff" : "#111111"} />
      </View>
    );

  if (!quiz)
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: colors.bg }}>
        <Text style={{ color: colors.text }}>Quiz not found.</Text>
      </View>
    );

  // RESULT SCREEN
  if (result !== null) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          padding: 24,
          gap: 12,
          backgroundColor: colors.bg,
        }}
        key={id}
      >
        <Text style={{ fontSize: 26, fontWeight: "bold", color: colors.text }}>
          Quiz Complete! 🎉
        </Text>
        <Text style={{ fontSize: 18, color: colors.subtext }}>
          Score: {result.score} / {result.total}
        </Text>
        <Text style={{ fontSize: 18, color: colors.subtext }}>
          Percentage: {result.percentage}%
        </Text>
        <Pressable
          onPress={() =>
            router.replace(`/(drawer)/(tabs)/thread/${thread_id}`) as any
          }
          style={({ pressed }) => ({
            backgroundColor: pressed ? "#1d4ed8" : "#2563eb",
            paddingHorizontal: 24,
            paddingVertical: 14,
            borderRadius: 12,
            marginTop: 8,
          })}
        >
          <Text style={{ color: "#ffffff", fontWeight: "600" }}>
            Return to Chat
          </Text>
        </Pressable>
      </View>
    );
  }

  const question = quiz.questions[currentIndex];
  const isLastQuestion = currentIndex === quiz.questions.length - 1;

  return (
    <View style={{ flex: 1, padding: 24, backgroundColor: colors.bg }} key={id}>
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
          fontSize: 17,
          color: colors.text,
          marginBottom: 24,
          lineHeight: 24,
        }}
      >
        {question.question_text}
      </Text>

      {/* Options */}
      {question.options.map((opt: string, idx: number) => {
        const isSelected = answers[currentIndex] === idx;
        return (
          <Pressable
            key={idx}
            onPress={() => handleAnswer(idx)}
            style={({ pressed }) => ({
              padding: 16,
              marginBottom: 12,
              borderRadius: 12,
              borderWidth: 2,
              borderColor: isSelected ? colors.selectedBorder : colors.border,
              backgroundColor: isSelected
                ? colors.selectedBg
                : pressed
                ? colors.card
                : colors.bg,
            })}
          >
            <Text
              style={{
                color: isSelected ? colors.selectedBorder : colors.text,
                fontWeight: isSelected ? "600" : "400",
              }}
            >
              {opt}
            </Text>
          </Pressable>
        );
      })}

      {/* Navigation / Submit */}
      {answers[currentIndex] !== null && (
        <Pressable
          onPress={
            isLastQuestion ? submitQuiz : () => setCurrentIndex(currentIndex + 1)
          }
          disabled={submitting}
          style={({ pressed }) => ({
            marginTop: 20,
            padding: 16,
            borderRadius: 12,
            alignItems: "center",
            backgroundColor: submitting
              ? colors.border
              : pressed
              ? "#15803d"
              : "#16a34a",
          })}
        >
          {submitting ? (
            <ActivityIndicator color="#ffffff" />
          ) : (
            <Text style={{ color: "#ffffff", fontWeight: "700", fontSize: 15 }}>
              {isLastQuestion ? "Submit Quiz" : "Next Question →"}
            </Text>
          )}
        </Pressable>
      )}
    </View>
  );
}
