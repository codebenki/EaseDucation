import Constants from "expo-constants";
import { supabase } from "./supabase.service";

interface ChatResponse {
  answer: string;
  quiz_id: string;
  thread_id: string;
}

interface SendMessageParams {
  formData: FormData;
  threadId?: string;
  endpoint: string;
}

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

/** Same machine Metro is serving. Port matches `uvicorn --port 8010`. */
function apiBaseUrl(): string {
  const host = Constants.expoConfig?.hostUri?.split(":")[0] || "localhost";
  return `http://${host}:8010`;
}

async function authHeader() {
  const { data } = await supabase.auth.getSession();
  return { Authorization: `Bearer ${data.session?.access_token}` };
}

export async function sendChatMessage({
  formData,
  threadId,
  endpoint,
}: SendMessageParams): Promise<ChatResponse> {
  const url = `${apiBaseUrl()}${endpoint}`;

  // Append context
  if (threadId) {
    formData.append("thread_id", threadId);
  }

  const response = await fetch(url, {
    method: "POST",
    headers: { Accept: "application/json", ...(await authHeader()) },
    body: formData,
  });

  const responseText = await response.text();
  let responseData: any = null;

  if (responseText) {
    try {
      responseData = JSON.parse(responseText);
    } catch {
      responseData = { answer: responseText };
    }
  }

  if (!response.ok) {
    throw new Error(responseData?.detail || responseData?.message || "Request failed");
  }

  return {
    answer: responseData?.answer ?? "No answer returned from the server.",
    quiz_id: responseData?.quiz_id,
    thread_id: responseData?.thread_id,
  };
}

export async function sendQuiz(
  answers: Record<string, number | null>,
  quiz_id: string,
  threadId?: string
): Promise<QuizEvaluationResponse> {
  const formData = new FormData();
  formData.append("quiz_id", quiz_id);
  formData.append("answers", JSON.stringify(answers));
  if (threadId) {
    formData.append("thread_id", threadId);
  }

  const response = await fetch(`${apiBaseUrl()}/evaluate`, {
    method: "POST",
    headers: await authHeader(),
    body: formData,
  });

  const responseText = await response.text();
  let responseData: any = null;

  if (responseText) {
    try {
      responseData = JSON.parse(responseText);
    } catch {
      responseData = { error: responseText };
    }
  }

  if (!response.ok) {
    throw new Error(responseData?.detail || responseData?.message || "Evaluation failed");
  }

  return responseData as QuizEvaluationResponse;
}
