import React from "react";
import { View, Text, Pressable, ScrollView, ActivityIndicator, useColorScheme } from "react-native";
import { useRouter } from "expo-router";
import { cn } from "@/constants/utils";
import { QuizEvaluation } from "@/services/review-service";

interface QuizReviewScreenProps {
  evaluation: QuizEvaluation;
  quizTitle: string;
  onBack: () => void;
}

export function QuizReviewScreen({ evaluation, quizTitle, onBack }: QuizReviewScreenProps) {
  const router = useRouter();
  const colorScheme = useColorScheme() ?? "light";
  const isDark = colorScheme === "dark";

  const colors = {
    bg: isDark ? "#000000" : "#ffffff",
    text: isDark ? "#ffffff" : "#000000",
    subtext: isDark ? "#a1a1aa" : "#555555",
    correctBg: "#166534",
    correctText: "#86efac",
    correctBorder: "#16a34a",
    incorrectBg: "#7f1d1d",
    incorrectText: "#fca5a5",
    incorrectBorder: "#dc2626",
  };

  return (
    <View className={cn("flex-1 p-6 items-center", isDark ? "bg-zinc-950" : "bg-white")} style={{ width: "100%" }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
        {/* Centering wrapper for web compatibility */}
        <View style={{ width: "100%", alignItems: "center", flexDirection: "column" }}>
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
              {quizTitle}
            </Text>
            <Text className={cn("text-lg", isDark ? "text-zinc-300" : "text-zinc-600")}>
              Score: {evaluation.score} / {evaluation.total}
            </Text>
            <Text className={cn("text-3xl font-bold", isDark ? "text-green-400" : "text-green-600")}>
              {evaluation.percentage}%
            </Text>
          </View>

          {/* Review Section */}
          <View className={cn("max-w-[400px] self-center", isDark ? "text-white" : "text-zinc-900")}>
            <Text className={cn("text-xl font-bold mb-4", isDark ? "text-white" : "text-zinc-900")}>
              Review Your Answers
            </Text>

            {evaluation.review.map((item: any, index: number) => (
              <View
                key={index}
                className={cn(
                  "mb-4 p-4 rounded-xl border self-center w-full",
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
              onPress={onBack}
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
      </ScrollView>
    </View>
  );
}