"""
Multi-AI orchestration: ChatGPT → Claude → DeepSeek → Gemini → System summary.
Each step receives the previous AI's output and adds its own perspective.
"""
import asyncio
from typing import AsyncIterator, Callable, Awaitable
from .base import AIProvider


WORKFLOW = [
    {
        "ai_name": "ChatGPT",
        "role_zh": "初稿撰寫",
        "role_en": "Initial Draft",
        "system_zh": "你是 ChatGPT。請針對使用者的問題提供詳細、有條理的初步回答。",
        "system_en": "You are ChatGPT. Provide a detailed, well-structured initial answer to the user's question.",
    },
    {
        "ai_name": "Claude",
        "role_zh": "深度審查",
        "role_en": "Deep Review",
        "system_zh": "你是 Claude。請審查前一個 AI 的回答，補充更深入的見解、指出潛在問題，並提出改進建議。",
        "system_en": "You are Claude. Review the previous AI's answer, add deeper insights, point out potential issues, and suggest improvements.",
    },
    {
        "ai_name": "DeepSeek",
        "role_zh": "邏輯驗證",
        "role_en": "Logic Verification",
        "system_zh": "你是 DeepSeek。請從邏輯和技術角度驗證前面的討論，糾正任何錯誤，並確保準確性。",
        "system_en": "You are DeepSeek. Verify the previous discussion from a logical and technical perspective, correct any errors, and ensure accuracy.",
    },
    {
        "ai_name": "Gemini",
        "role_zh": "多角度補充",
        "role_en": "Multi-angle Supplement",
        "system_zh": "你是 Gemini。請從不同角度補充前面討論中遺漏的觀點，提供創意或替代方案。",
        "system_en": "You are Gemini. Add perspectives missing from the previous discussion, offering creative or alternative approaches.",
    },
    {
        "ai_name": "System",
        "role_zh": "最終整合",
        "role_en": "Final Summary",
        "system_zh": "你是系統整合器。請將所有 AI 的觀點整合成一個清晰、完整、可執行的最終答案。",
        "system_en": "You are the System integrator. Synthesize all AI perspectives into one clear, complete, actionable final answer.",
    },
]


StepCallback = Callable[[str, str, str], Awaitable[None]]  # (ai_name, role, chunk)


async def run_orchestration(
    user_input: str,
    language: str,
    providers: dict[str, AIProvider],
    on_chunk: StepCallback,
    on_step_start: Callable[[str, str], Awaitable[None]],
    on_step_done: Callable[[str], Awaitable[None]],
):
    """
    Run the 5-AI workflow. Calls on_chunk for each text chunk,
    on_step_start when a new AI begins, on_step_done when it finishes.
    providers: dict mapping ai_name -> AIProvider instance (only available ones)
    """
    lang = "zh" if language == "zh" else "en"
    conversation_history = [{"role": "user", "content": user_input}]
    accumulated_context = f"User question: {user_input}\n\n"

    for step in WORKFLOW:
        ai_name = step["ai_name"]
        role = step[f"role_{lang}"]
        system = step[f"system_{lang}"]

        provider = providers.get(ai_name)
        if provider is None:
            # Skip unavailable providers gracefully
            continue

        await on_step_start(ai_name, role)

        step_text = ""
        messages = [{"role": "user", "content": accumulated_context}]

        async for chunk in provider.stream_chat(messages, system_prompt=system):
            step_text += chunk
            await on_chunk(ai_name, role, chunk)

        await on_step_done(ai_name)
        accumulated_context += f"\n[{ai_name} - {role}]:\n{step_text}\n"
