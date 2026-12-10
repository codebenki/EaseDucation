import { supabase } from "@/services/supabase.service";

export interface QuestionReview {
  question_text: string;
  user_answer_idx: number | null;
  user_answer_text: string | null;
  correct_answer_idx: number;
  correct_answer_text: string;
  explanation: string;
  is_correct: boolean;
}

export interface QuizEvaluation {
  evaluation_id: string;
  score: number;
  total: number;
  percentage: number;
  review: QuestionReview[];
}

export interface QuizWithQuestions {
  id: string;
  title: string;
  questions: Array<{
    id: string;
    question_text: string;
    options: string[];
    correct_idx: number;
    explanation: string;
  }>;
}

/**
 * Fetch a quiz evaluation by ID
 */
export async function fetchEvaluation(evaluationId: string): Promise<QuizEvaluation | null> {
  const { data, error } = await supabase
    .from("quiz_evaluations")
    .select("*")
    .eq("id", evaluationId)
    .single();

  if (error || !data) {
    console.error("Failed to fetch evaluation:", error);
    return null;
  }

  return {
    evaluation_id: data.id,
    score: data.score,
    total: data.total,
    percentage: data.percentage,
    review: data.review_data as QuestionReview[],
  };
}

/**
 * Fetch a quiz with its questions (ordered by id)
 */
export async function fetchQuizWithQuestions(quizId: string): Promise<QuizWithQuestions | null> {
  const [quizResp, questionsResp] = await Promise.all([
    supabase.from("questionnaires").select("*").eq("id", quizId).single(),
    supabase
      .from("questions")
      .select("id, question_text, options, correct_idx, explanation")
      .eq("questionnaire_id", quizId)
      .order("id", { ascending: true }),
  ]);

  if (quizResp.error || !quizResp.data || questionsResp.error) {
    console.error("Failed to fetch quiz:", quizResp.error || questionsResp.error);
    return null;
  }

  return {
    ...quizResp.data,
    questions: questionsResp.data || [],
  };
}