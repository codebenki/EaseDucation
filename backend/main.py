import os

from dotenv import load_dotenv
from fastapi import Depends, FastAPI, Form, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware

from llama_index.core import Settings
from llama_index.llms.groq import Groq
from llama_index.embeddings.huggingface import HuggingFaceEmbedding
from llama_index.core.llms import ChatMessage

from auth import get_current_user_id
from chat import save_message
from chat_init import initialize_chat_session
from middleware import CORSOnErrorMiddleware
from quiz import update_quiz_prof_id
from quiz_agent import generate_quiz
from evaluate import evaluate_quiz

from schemas import QuizEvaluation


load_dotenv()

# --- 1. CONFIGURATION ---
Settings.llm = Groq(
    model="openai/gpt-oss-120b",
    api_key=os.getenv("GROQ_API_KEY"),
)
Settings.embed_model = HuggingFaceEmbedding(
    model_name="Qwen/Qwen3-Embedding-0.6B", 
    device="cpu"
)

app = FastAPI()


# Order matters: CORSOnErrorMiddleware must wrap CORSMiddleware so it can
# catch exceptions that escape past it.
app.add_middleware(CORSOnErrorMiddleware)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# --- 3. ENDPOINTS ---

@app.post("/chat")
async def chat(
    message: str = Form(...),
    thread_id: str = Form(None),
    file: UploadFile = File(None),
    profiles_id: str = Depends(get_current_user_id)
):
    session = await initialize_chat_session(message, thread_id, profiles_id, file)

    context_instruction = ""
    if file:
        context_instruction = f"""
        NOTE: A new document ({file.filename}) has been uploaded. 
        Focus ONLY on this new content and ignore previous document discussions unless asked to compare.
        """

    chat_prompt = f"""
    You are a helpful educational assistant.
    {context_instruction} 
    - THINK before answering.
    - If you do not know the answer, say you don't know.
    CONTEXT FROM DOCUMENT:
    {session['document_context'] if session['document_context'] else "No document provided."}
    """

    response = await Settings.llm.achat(
        messages=[
            ChatMessage(role='system', content=chat_prompt),
            *session['history'],
            ChatMessage(role='user', content=message)
        ]
    )

    answer = str(response.message.content)
    await save_message(session['thread_id'], 'assistant', answer, profiles_id)

    return {'answer': answer, 'thread_id': session['thread_id']}

@app.post("/quiz")
async def quiz(
    message: str = Form(...),
    thread_id: str = Form(None),
    file: UploadFile = File(None),
    profiles_id: str = Depends(get_current_user_id)
):
    session = await initialize_chat_session(message, thread_id, profiles_id, file)

    quiz_id, reply = await generate_quiz(message, session, profiles_id)

    if not quiz_id:
        answer = reply or "Failed to generate quiz."
        await save_message(session['thread_id'], 'assistant', answer, profiles_id)
        return {'thread_id': session['thread_id'], 'answer': answer}

    await save_message(session['thread_id'], 'assistant', "Quiz Generated!", profiles_id, quiz_id=quiz_id)
    await update_quiz_prof_id(quiz_id, profiles_id)

    return {
        'quiz_id': quiz_id, 
        'thread_id': session['thread_id'],
        'answer': "Quiz Generated!"
    }

@app.post("/evaluate")
async def evaluate(
    quiz_id: str = Form(...),
    answers: str = Form(...),
    thread_id: str = Form(None),
    profiles_id: str = Depends(get_current_user_id)
):
    import json
    from schemas import QuizEvaluation
    payload = QuizEvaluation(quiz_id=quiz_id, answers=json.loads(answers))
    result = await evaluate_quiz(payload, profiles_id=profiles_id, thread_id=thread_id)
    return result

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
