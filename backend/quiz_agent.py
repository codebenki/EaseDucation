from llama_index.core import Settings
from llama_index.core.agent.workflow import FunctionAgent
from llama_index.core.workflow import Context

from tools import create_tools


async def generate_quiz(message: str, session: dict, profiles_id: str) -> tuple[str | None, str]:
    """Runs the quiz agent. Returns the saved quiz's id (None if none was saved) and the agent's reply."""
    # Collect quiz_ids saved by the tool during the agent run
    saved_quiz_ids: list[str] = []
    tools = create_tools(session['index'], profiles_id, saved_quiz_ids)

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

    # Only trust ids captured from the tool call: agent text can be steered by the user
    quiz_id = saved_quiz_ids[-1] if saved_quiz_ids else None
    return quiz_id, str(response)
