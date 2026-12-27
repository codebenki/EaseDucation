import { QuizEvaluation } from "./quiz";

export type ColorScheme = "light" | "dark";

export interface ChatTheme {
  text: string;
  inputBg: string;
  previewBg: string;
  border: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  quiz_id?: string;
  fileName?: string;
  evaluation?: QuizEvaluation;
}
