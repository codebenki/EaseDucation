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

export interface QuizQuestion {
  id: string;
  question_text: string;
  options: string[];
  correct_idx: number;
  explanation: string;
}

export interface QuizWithQuestions {
  id: string;
  title: string;
  questions: QuizQuestion[];
}
