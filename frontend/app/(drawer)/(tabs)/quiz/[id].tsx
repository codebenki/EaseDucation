import { useEffect, useState } from "react";
import { View, Text, Pressable, ActivityIndicator, ScrollView, useColorScheme } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { supabase } from "@/services/supabase.service";
import { sendQuiz } from "@/services/chat-service";
import { getProfileId } from "@/services/supabase.service";
import { cn } from "@/constants/utils";

interface QuestionReview {
  question_text: string;
  user_answer_idx: number | null;
  user_answer_text: string | null;
  correct_answer_idx: number;
  correct_answer_text: string;
  explanation: string;
  is_correct: boolean;
}

interface QuizEvaluationResponse {
  evaluation_id: string;
  score: number;
  total: number;
  percentage: number;
  review: QuestionReview[];
}

export default function QuizSession() {
  const { id, thread_id, review, evaluation_id } = useLocalSearchParams<{
    id: string;
    thread_id: string;
    review?: string;
    evaluation_id?: string;
  }>();
  const router = useRouter();
  const colorScheme = useColorScheme() ?? "light";
  const isDark = colorScheme === "dark";
  const isReviewMode = review === "true";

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
    correctBg: "#166534",
    correctText: "#86efac",
    correctBorder: "#16a34a",
    incorrectBg: "#7f1d1d",
    incorrectText: "#fca5a5",
    incorrectBorder: "#dc2626",
  };

  const [quiz, setQuiz] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  const [result, setResult] = useState<QuizEvaluationResponse | null>(null);
  const [profilesId, setProfilesId] = useState<string | null>(null);

  useEffect(() => {
    if (isReviewMode && evaluation_id) {
      fetchEvaluation();
    } else {
      fetchQuiz();
      getProfileId().then(setProfilesId);
    }
  }, [id, evaluation_id, isReviewMode]);

  async function fetchQuiz() {
    const { data, error } = await supabase
      .from("questionnaires")
      .select("*, questions(*)")
      .eq("id", id)
      .single();

    if (!error && data) {
      setQuiz(data);
      setAnswers(new Array(data.questions.length).fill(null));
    }
    setLoading(false);
  }

  async function fetchEvaluation() {
    setLoading(true);
    const { data, error } = await supabase
      .from("quiz_evaluations")
      .select("*")
      .eq("id", evaluation_id)
      .single();

    if (!error && data) {
      setResult({
        evaluation_id: data.id,
        score: data.score,
        total: data.total,
        percentage: data.percentage,
        review: data.review_data,
      });
      const { data: quizData } = await supabase
        .from("questionnaires")
        .select("*, questions(*)")
        .eq("id", id)
        .single();
      if (quizData) setQuiz(quizData);
    }
    setLoading(false);
  }

  const handleAnswer = (idx: number) => {
    const newAnswers = [...answers];
    newAnswers[currentIndex] = idx;
    setAnswers(newAnswers);
  };

  const submitQuiz = async () => {
    if (!profilesId) {
      const pid = await getProfileId();
      setProfilesId(pid);
    }
    setSubmitting(true);
    try {
      const data = await sendQuiz(answers, id, profilesId!, thread_id);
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

  // REVIEW / RESULT SCREEN
  if (result !== null) {
    return (
      <View
        className={cn(
          "flex-1 p-6 items-center",
          isDark ? "bg-zinc-950" : "bg-white"
        )}
        key={id}
      >
        <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
          {/* Centering wrapper for web compatibility */}
          <View style={{ width: '100%', alignItems: 'center', flexDirection: 'column' }}>
            {/* Header */}
            <View
            className={cn(
              "max-w-[400px] p-6 rounded-2xl border items-center gap-3 mb-6",
              isDark ? "bg-zinc-900 border-zinc-800" : "bg-zinc-50 border-zinc-200"
            )}
          >
            <Text className={cn("text-2xl font-bold text-center", isDark ? "text-white" : "text-zinc-900")}>
              Quiz Complete! 🎉
            </Text>
            <Text className={cn("text-lg", isDark ? "text-zinc-300" : "text-zinc-600")}>
              Score: {result.score} / {result.total}
            </Text>
            <Text className={cn("text-3xl font-bold", isDark ? "text-green-400" : "text-green-600")}>
              {result.percentage}%
            </Text>
          </View>

          {/* Review Section */}
          <View className={cn("max-w-[400px] self-center", isDark ? "text-white" : "text-zinc-900")}>
            <Text className={cn("text-xl font-bold mb-4", isDark ? "text-white" : "text-zinc-900")}>
              Review Your Answers
            </Text>
            
            {result.review.map((item: QuestionReview, index: number) => (
              <View
                key={index}
                className={cn(
                  "mb-4 p-4 rounded-xl border",
                  item.is_correct
                    ? "bg-green-50 border-green-200"
                    : "bg-red-50 border-red-200"
                )}
                style={isDark ? { 
                  backgroundColor: item.is_correct ? colors.correctBg : colors.incorrectBg,
                  borderColor: item.is_correct ? colors.correctBorder : colors.incorrectBorder,
                } : {}}
              >
                {/* Question */}
                <Text className={cn("font-bold mb-2", isDark ? "text-white" : "text-zinc-900")}>
                  Q{index + 1}: {item.question_text}
                </Text>

                {/* User Answer */}
                <View className="mb-2">
                  <Text className={cn("text-sm font-medium", isDark ? "text-zinc-300" : "text-zinc-600")}>
                    Your Answer:
                  </Text>
                  <Text className={cn(
                    "font-semibold",
                    item.is_correct
                      ? (isDark ? "text-green-400" : "text-green-700")
                      : (isDark ? "text-red-400" : "text-red-700")
                  )}>
                    {item.user_answer_text ? `${item.user_answer_text} ${item.is_correct ? "✓" : "✗"}` : "Not answered"}
                  </Text>
                </View>

                {/* Correct Answer (only show if user was wrong) */}
                {!item.is_correct && (
                  <View className="mb-2">
                    <Text className={cn("text-sm font-medium", isDark ? "text-zinc-300" : "text-zinc-600")}>
                      Correct Answer:
                    </Text>
                    <Text className={cn("font-semibold", isDark ? "text-green-400" : "text-green-700")}>
                      {item.correct_answer_text} ✓
                    </Text>
                  </View>
                )}

                {/* Explanation */}
                {item.explanation && (
                  <View className={cn("mt-2 pt-2 border-t", isDark ? "border-zinc-700" : "border-zinc-200")}>
                    <Text className={cn("text-sm font-medium", isDark ? "text-zinc-300" : "text-zinc-600")}>
                      Explanation:
                    </Text>
                    <Text className={cn("text-sm mt-1", isDark ? "text-zinc-400" : "text-zinc-700")}>
                      {item.explanation}
                    </Text>
                  </View>
                )}
              </View>
            ))}

            {/* Return to Chat Button */}
            <Pressable
              onPress={() => router.back()}
              className="w-full mt-6 active:opacity-80"
            >
              <View className="w-full bg-blue-600 px-6 py-4 rounded-xl items-center justify-center">
                <Text className="text-white font-semibold text-base text-center">
                  Return to Chat
                </Text>
              </View>
            </Pressable>
          </View>
          </View>
          {/* End centering wrapper */}
        </ScrollView>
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