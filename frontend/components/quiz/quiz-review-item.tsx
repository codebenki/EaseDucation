import React from "react";
import { Text, useColorScheme, View } from "react-native";
import { cn } from "@/constants/utils";
import { QuestionReview } from "@/types/quiz";

interface QuizReviewItemProps {
  item: QuestionReview;
  index: number;
}

export function QuizReviewItem({ item, index }: QuizReviewItemProps) {
  const colorScheme = useColorScheme() ?? "light";
  const isDark = colorScheme === "dark";

  const colors = {
    correctBg: "#166534",
    correctBorder: "#16a34a",
    incorrectBg: "#7f1d1d",
    incorrectBorder: "#dc2626",
  };

  return (
    <View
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
  );
}
