import React from "react";
import { Pressable, ScrollView, Text, useColorScheme, View } from "react-native";
import { cn } from "@/constants/utils";
import { QuizEvaluation } from "@/types/quiz";
import { QuizReviewItem } from "./quiz-review-item";

interface QuizReviewScreenProps {
  evaluation: QuizEvaluation;
  onBack: () => void;
}

export function QuizReviewScreen({ evaluation, onBack }: QuizReviewScreenProps) {
  const colorScheme = useColorScheme() ?? "light";
  const isDark = colorScheme === "dark";

  return (
    <View
      className={cn(
        "flex-1 p-6 items-center",
        isDark ? "bg-zinc-950" : "bg-white"
      )}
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
          
          {evaluation.review.map((item, index) => (
            <QuizReviewItem key={index} item={item} index={index} />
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
        {/* End centering wrapper */}
      </ScrollView>
    </View>
  );
}
