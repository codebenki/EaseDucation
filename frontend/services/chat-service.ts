import Constants from "expo-constants";

interface ChatResponse {
  answer: string;
  quiz_id: string;
  thread_id: string;
}

interface SendMessageParams {
  formData: FormData;
  profilesId: string;
  threadId?: string;
  endpoint: string;
}

/** Same machine Metro is serving. Port matches `uvicorn --port 8010`. */
function apiBaseUrl(): string {
  const host = Constants.expoConfig?.hostUri?.split(":")[0] || "localhost";
  return `http://${host}:8010`;
}

export async function sendChatMessage({
  formData,
  profilesId,
  threadId,
  endpoint,
}: SendMessageParams): Promise<ChatResponse> {
  const url = `${apiBaseUrl()}${endpoint}`;

  // Append context
  formData.append("profiles_id", profilesId);
  if (threadId) {
    formData.append("thread_id", threadId);
  }

  const response = await fetch(url, {
    method: "POST",
    headers: { Accept: "application/json" },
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
    throw new Error(responseData?.message || "Request failed");
  }

  return {
    answer: responseData?.answer ?? "No answer returned from the server.",
    quiz_id: responseData?.quiz_id,
    thread_id: responseData?.thread_id,
  };
}

export async function sendQuiz(answers: any, quiz_id: any) {
  return await fetch(`${apiBaseUrl()}/evaluate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      quiz_id: quiz_id,
      answers: answers,
    }),
  });
}
