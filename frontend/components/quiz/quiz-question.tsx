import React from "react";
import { ActivityIndicator, Pressable, Text, useColorScheme, View } from "react-native";
import { QuizQuestion } from "@/types/quiz";

interface QuizQuestionViewProps {
  title: string;
  question: QuizQuestion;
  index: number;
  total: number;
  selected: number | null;
  submitting: boolean;
  onSelect: (idx: number) => void;
  onNext: () => void;
}

export function QuizQuestionView({
  title,
  question,
  index,
  total,
  selected,
  submitting,
  onSelect,
  onNext,
}: QuizQuestionViewProps) {
  const colorScheme = useColorScheme() ?? "light";
  const isDark = colorScheme === "dark";
  const isLastQuestion = index === total - 1;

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

  return (
    <View style={{ flex: 1, padding: 24, backgroundColor: colors.bg }}>
      <View>
        {/* Progress */}
        <Text style={{ fontSize: 12, color: colors.subtext, marginBottom: 4 }}>
          Question {index + 1} of {total}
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
          {title}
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
          {question.options.map((opt, idx) => {
            const isSelected = selected === idx;
            return (
              <Pressable
                key={idx}
                onPress={() => onSelect(idx)}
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
      {selected !== null && (
        <Pressable
          onPress={onNext}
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
