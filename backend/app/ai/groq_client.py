import os
from groq import Groq
from app.config import settings
from app.utils.logger import get_logger

logger = get_logger("ai.groq_client")

_groq_client_instance = None

def get_groq_client() -> Groq | None:
    """Singleton accessor for Groq SDK client."""
    global _groq_client_instance
    api_key = settings.GROQ_API_KEY or os.getenv("GROQ_API_KEY", "")
    if not api_key:
        logger.warning("GROQ_API_KEY is not configured in environment variables.")
        return None
    if _groq_client_instance is None:
        try:
            _groq_client_instance = Groq(api_key=api_key)
            logger.info("Groq API client initialized successfully.")
        except Exception as e:
            logger.error(f"Failed to initialize Groq API client: {e}")
            return None
    return _groq_client_instance

def generate_chat_completion(system_prompt: str, user_prompt: str, temperature: float = 0.1) -> str:
    """Generate structured response from Groq LLM API with graceful error handling."""
    client = get_groq_client()
    if not client:
        raise ValueError("Groq API client is uninitialized. Please set a valid GROQ_API_KEY in backend/.env.")

    model_name = settings.GROQ_MODEL
    logger.info(f"Sending chat completion request to Groq model '{model_name}'...")
    
    try:
        response = client.chat.completions.create(
            model=model_name,
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt}
            ],
            temperature=temperature,
            response_format={"type": "json_object"}
        )
        content = response.choices[0].message.content
        logger.info("Successfully received JSON chat response from Groq.")
        return content
    except Exception as e:
        logger.error(f"Groq API call failed: {e}")
        raise e
