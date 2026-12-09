import os
import json
import re

from dotenv import load_dotenv
from fastapi import FastAPI, Form, Request, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from starlette.middleware.base import BaseHTTPMiddleware
from fastapi.responses import JSONResponse
from starlette.middleware.base import BaseHTTPMiddleware

from llama_index.core import Settings
from llama_index.llms.groq import Groq
from llama_index.embeddings.huggingface import HuggingFaceEmbedding
from llama_index.core.agent.workflow import FunctionAgent
from llama_index.core.llms import ChatMessage
from llama_index.core.workflow import Context

from tools import create_tools
from chat import save_message
from chat_init import initialize_chat_session
from quiz import update_quiz_prof_id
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


class CORSOnErrorMiddleware(BaseHTTPMiddleware):
    """
    Starlette's CORSMiddleware strips CORS headers from unhandled 500 responses.
    This middleware sits outside it and re-stamps CORS headers on any error
    so the browser sees the actual status code instead of 'Failed to fetch'.
    """
    async def dispatch(self, request: Request, call_next):
        try:
            response = await call_next(request)
            return response
        except Exception as exc:
            origin = request.headers.get("origin", "*")
            return JSONResponse(
                status_code=500,
                content={"message": str(exc)},
                headers={
                    "Access-Control-Allow-Origin": origin,
                    "Access-Control-Allow-Credentials": "true",
                },
            )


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


def _extract_quiz_id(response) -> str | None:
    """
    Try multiple places the agent may have put the quiz_id:
    1. response.raw (Groq native format)
    2. str(response) text content
    """
    candidates: list[str] = []

    try:
        candidates.append(response.raw["choices"][0]["message"]["content"])
    except (AttributeError, KeyError, IndexError, TypeError):
        pass

    try:
        text = str(response)
        if text:
            candidates.append(text)
    except Exception:
        pass

    for text in candidates:
        if not text:
            continue
        # Try direct JSON parse
        try:
            data = json.loads(text)
            if isinstance(data, dict) and data.get("quiz_id"):
                return data["quiz_id"]
        except json.JSONDecodeError:
            pass
        # Try regex extraction (handles markdown code fences, etc.)
        match = re.search(r'"quiz_id"\s*:\s*"([^"]+)"', text)
        if match:
            return match.group(1)

    return None



def _extract_quiz_id(response) -> str | None:
    """
    Try multiple places the agent may have put the quiz_id:
    1. response.raw (Groq native format)
    2. str(response) text content
    """
    candidates: list[str] = []

    try:
        candidates.append(response.raw["choices"][0]["message"]["content"])
    except (AttributeError, KeyError, IndexError, TypeError):
        pass

    try:
        text = str(response)
        if text:
            candidates.append(text)
    except Exception:
        pass

    for text in candidates:
        if not text:
            continue
        # Try direct JSON parse
        try:
            data = json.loads(text)
            if isinstance(data, dict) and data.get("quiz_id"):
                return data["quiz_id"]
        except json.JSONDecodeError:
            pass
        # Try regex extraction (handles markdown code fences, etc.)
        match = re.search(r'"quiz_id"\s*:\s*"([^"]+)"', text)
        if match:
            return match.group(1)

    return None


# --- 3. ENDPOINTS ---

@app.post("/chat")
async def chat(
    message: str = Form(...),
    profiles_id: str = Form(...),
    thread_id: str = Form(None),
    file: UploadFile = File(None)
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
    profiles_id: str = Form(...),
    thread_id: str = Form(None),
    file: UploadFile = File(None)
):
    session = await initialize_chat_session(message, thread_id, profiles_id, file)

    # Collect quiz_ids saved by the tool during the agent run
    saved_quiz_ids: list[str] = []
    tools = create_tools(session['index'], saved_quiz_ids)

    quiz_schema = """
    {
        "title": "Quiz Title",
        "questions": [
            {"text": "string", "options": ["a", "b", "c", "d"], "correct_idx": int, "explanation": "string"}
        ]
    }
    """
    quiz_result_schema = """{ "quiz_id": "string" }"""

    agent_prompt = f"""
    You are a Quiz Generation Engine. 

    SCHEMA:
    You must generate a list of questions where each object follows this EXACT structure:
    {quiz_schema}

    RESPONSE SCHEMA:
    ONLY return this EXACT structure: {quiz_result_schema}

    STRICT RULES:
    1. 'correct_idx' MUST be an integer (0-3).
    2. 'options' MUST be an array of exactly 4 strings.
    3. Once you have built this structure, pass it to 'save_quiz' immediately.
    4. Do NOT add any extra fields or change the key names.
    5. If not given by the user, limit questions to 5.
    6. You decide the Quiz Title.
    CONTEXT FROM DOCUMENT:
    {session['document_context'] if session['document_context'] else "No document provided."}
    
    TASK: 
    If a document is present, generate questions and call 'save_quiz'.
    """

    agent = FunctionAgent(
        name="EaseDucation_Quiz_Agent",
        tools=tools,
        llm=Settings.llm,
        system_prompt=agent_prompt,
        streaming=False,
    )

    ctx = Context(agent)
    
    # Run the agent
    response = await agent.run(
        user_msg=message, 
        memory=session['memory'], 
        ctx=ctx,
        temperature=0.2,
        max_iterations=10,
        verbose=False
    )

    # Prefer quiz_id captured directly from the tool call; fall back to parsing agent text
    quiz_id = saved_quiz_ids[-1] if saved_quiz_ids else _extract_quiz_id(response)

    if not quiz_id:
        answer = str(response) or "Failed to generate quiz."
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
    profiles_id: str = Form(None),
    thread_id: str = Form(None)
):
    import json
    from schemas import QuizEvaluation
    payload = QuizEvaluation(quiz_id=quiz_id, answers=json.loads(answers))
    result = await evaluate_quiz(payload, profiles_id=profiles_id, thread_id=thread_id)
    return result

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
