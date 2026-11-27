from pydantic import BaseModel
from typing import List, Optional

class QuizEvaluation(BaseModel):
    quiz_id: str
    answers: List[Optional[int]]