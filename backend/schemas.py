from pydantic import BaseModel
from typing import List, Optional

class QuizEvaluation(BaseModel):
    quiz_id: str
    answers: List[Optional[int]]

class QuestionReview(BaseModel):
    question_text: str
    user_answer_idx: Optional[int]
    user_answer_text: Optional[str]
    correct_answer_idx: int
    correct_answer_text: str
    explanation: str
    is_correct: bool

class QuizEvaluationResponse(BaseModel):
    evaluation_id: str
    score: int
    total: int
    percentage: float
    review: List[QuestionReview]