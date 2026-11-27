from use_supabase import use_supabase
from schemas import QuizEvaluation

supabase = use_supabase()

async def evaluate_quiz(payload: QuizEvaluation):
    try:
        # 2. Fetch the correct answers from Supabase
        # CRITICAL: .order("id") ensures the DB questions match your array index 0...N
        response = supabase.table("questions") \
            .select("id, correct_idx") \
            .eq("questionnaire_id", payload.quiz_id) \
            .order("id") \
            .execute()
        
        db_questions = response.data
        
        # 3. Validation: Ensure array lengths match
        if len(payload.answers) != len(db_questions):
            return {"error": "Mismatched answer count", "expected": len(db_questions), "received": len(payload.answers)}

        # 4. Evaluation Loop
        score = 0

        for i, user_answer in enumerate(payload.answers):
            # Map the current loop index to the DB question
            correct_answer = db_questions[i]["correct_idx"]
            
            # Check for match (handling nulls if user skipped a question)
            is_match = (user_answer == correct_answer)
            
            if is_match:
                score += 1

        # 5. Return aggregated response
        return {
            "score": score,
            "total": len(db_questions),
            "percentage": round((score / len(db_questions)) * 100, 2),
        }

    except Exception as e:
        print(f"Evaluation Error: {e}")
        return {"error": "Internal server error during evaluation"}, 500