from use_supabase import use_supabase
from schemas import QuizEvaluation, QuestionReview, QuizEvaluationResponse
import uuid

supabase = use_supabase()

async def evaluate_quiz(payload: QuizEvaluation, profiles_id: str = None, thread_id: str = None):
    try:
        # 1. Fetch the quiz (questionnaire) to get profiles_id if not provided
        quiz_resp = supabase.table("questionnaires") \
            .select("id, profiles_id") \
            .eq("id", payload.quiz_id) \
            .single() \
            .execute()
        
        quiz_data = quiz_resp.data
        if not quiz_data:
            return {"error": "Quiz not found"}, 404
        
        # Use profiles_id from quiz if not provided
        if profiles_id is None:
            profiles_id = quiz_data.get("profiles_id")
        
        # 2. Fetch full question data from Supabase
        # CRITICAL: .order("id") ensures the DB questions match your array index 0...N
        response = supabase.table("questions") \
            .select("id, question_text, options, correct_idx, explanation") \
            .eq("questionnaire_id", payload.quiz_id) \
            .order("id") \
            .execute()
        
        db_questions = response.data
        
        # 3. Validation: Ensure array lengths match
        if len(payload.answers) != len(db_questions):
            return {"error": "Mismatched answer count", "expected": len(db_questions), "received": len(payload.answers)}

        # 4. Evaluation Loop + Build Review Data
        score = 0
        review_data = []
        
        for i, user_answer in enumerate(payload.answers):
            db_q = db_questions[i]
            correct_answer_idx = db_q["correct_idx"]
            options = db_q["options"]
            
            # Check for match (handling nulls if user skipped a question)
            is_match = (user_answer == correct_answer_idx)
            
            if is_match:
                score += 1
            
            # Build review entry
            user_answer_text = options[user_answer] if user_answer is not None and user_answer < len(options) else None
            correct_answer_text = options[correct_answer_idx] if correct_answer_idx < len(options) else ""
            
            review_entry = QuestionReview(
                question_text=db_q["question_text"],
                user_answer_idx=user_answer,
                user_answer_text=user_answer_text,
                correct_answer_idx=correct_answer_idx,
                correct_answer_text=correct_answer_text,
                explanation=db_q.get("explanation", ""),
                is_correct=is_match
            )
            review_data.append(review_entry)
        
        total = len(db_questions)
        percentage = round((score / total) * 100, 2) if total > 0 else 0
        
        # 5. Save evaluation to quiz_evaluations table
        evaluation_id = str(uuid.uuid4())
        
        eval_insert = supabase.table("quiz_evaluations").insert({
            "id": evaluation_id,
            "quiz_id": payload.quiz_id,
            "profiles_id": profiles_id,
            "thread_id": thread_id or "",
            "answers": payload.answers,
            "score": score,
            "total": total,
            "percentage": percentage,
            "review_data": [r.model_dump() for r in review_data]
        }).execute()
        
        if not eval_insert.data:
            print(f"Warning: Failed to save evaluation to database")
        
        # 6. Return detailed response
        return QuizEvaluationResponse(
            evaluation_id=evaluation_id,
            score=score,
            total=total,
            percentage=percentage,
            review=review_data
        ).model_dump()

    except Exception as e:
        print(f"Evaluation Error: {e}")
        return {"error": "Internal server error during evaluation"}, 500