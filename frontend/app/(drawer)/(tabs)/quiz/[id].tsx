import { useEffect, useState } from "react";
import { View, Text, ActivityIndicator, useColorScheme } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { QuizQuestionView } from "@/components/quiz/quiz-question";
import { QuizReviewScreen } from "@/components/quiz/quiz-review-screen";
import { sendQuiz } from "@/services/chat-service";
import { fetchEvaluation, fetchQuizWithQuestions } from "@/services/review-service";
import { cn } from "@/constants/utils";
import { QuizEvaluation, QuizWithQuestions } from "@/types/quiz";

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

  const [quiz, setQuiz] = useState<QuizWithQuestions | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  const [result, setResult] = useState<QuizEvaluation | null>(null);

  useEffect(() => {
    if (isReviewMode && evaluation_id) {
      loadEvaluation(evaluation_id);
    } else {
      loadQuiz();
    }
  }, [id, evaluation_id, isReviewMode]);

  async function loadQuiz() {
    const data = await fetchQuizWithQuestions(id);
    if (data) {
      setQuiz(data);
      setAnswers(new Array(data.questions.length).fill(null));
    }
    setLoading(false);
  }

  async function loadEvaluation(evaluationId: string) {
    setLoading(true);
    const data = await fetchEvaluation(evaluationId);
    if (data) {
      setResult(data);
      const quizData = await fetchQuizWithQuestions(id);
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
    if (!quiz) return;
    setSubmitting(true);
    try {
      const answersById = Object.fromEntries(
        quiz.questions.map((q, i) => [q.id, answers[i]])
      );
      const data = await sendQuiz(answersById, id, thread_id);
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

  if (result !== null) {
    return <QuizReviewScreen key={id} evaluation={result} onBack={() => router.back()} />;
  }

  const isLastQuestion = currentIndex === quiz.questions.length - 1;

  return (
    <QuizQuestionView
      key={id}
      title={quiz.title}
      question={quiz.questions[currentIndex]}
      index={currentIndex}
      total={quiz.questions.length}
      selected={answers[currentIndex]}
      submitting={submitting}
      onSelect={handleAnswer}
      onNext={isLastQuestion ? submitQuiz : () => setCurrentIndex(currentIndex + 1)}
    />
  );
}
