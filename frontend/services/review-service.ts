import { getProfileId, supabase } from "@/services/supabase.service";
import { QuizEvaluation, QuizWithQuestions } from "@/types/quiz";

function toEvaluation(row: any): QuizEvaluation {
  return {
    evaluation_id: row.id,
    score: row.score,
    total: row.total,
    percentage: row.percentage,
    review: row.review_data,
  };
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

  return toEvaluation(data);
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

/**
 * Fetch the user's evaluations for a thread, keyed by quiz id
 */
export async function fetchThreadEvaluations(threadId: string): Promise<Map<string, QuizEvaluation>> {
  const profileId = await getProfileId();
  const { data, error } = await supabase
    .from("quiz_evaluations")
    .select("*")
    .eq("thread_id", threadId)
    .eq("profiles_id", profileId);

  const evaluations = new Map<string, QuizEvaluation>();
  if (error || !data) return evaluations;

  data.forEach((row) => evaluations.set(row.quiz_id, toEvaluation(row)));
  return evaluations;
}
