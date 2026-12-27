from pydantic import BaseModel
from typing import Dict, List, Optional

class QuizEvaluation(BaseModel):
    quiz_id: str
    answers: Dict[str, Optional[int]]  # question id -> selected option index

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