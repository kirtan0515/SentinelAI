"""
Groq Provider - free hosted open models via Groq's OpenAI-compatible API.
"""

import structlog

from app.core.config import settings
from app.gateway.providers.openai_provider import OpenAIProvider

logger = structlog.get_logger(__name__)


class GroqProvider(OpenAIProvider):
    """Groq API provider. Reuses the OpenAI client with a different base URL."""

    @property
    def provider_name(self) -> str:
        return "groq"

    def _extra_body(self, model: str) -> dict:
        """Keep gpt-oss reasoning short so replies use fewer tokens."""
        if model.startswith("openai/gpt-oss"):
            return {"reasoning_effort": settings.GROQ_REASONING_EFFORT}
        return {}

    def _get_client(self):
        """Lazy-initialize the OpenAI-compatible client pointed at Groq."""
        if self._client is None:
            from openai import AsyncOpenAI

            self._client = AsyncOpenAI(
                api_key=settings.GROQ_API_KEY,
                base_url=settings.GROQ_BASE_URL,
            )
        return self._client

    async def health_check(self) -> bool:
        """Check Groq API availability."""
        try:
            client = self._get_client()
            await client.chat.completions.create(
                model="openai/gpt-oss-20b",
                messages=[{"role": "user", "content": "ping"}],
                max_tokens=1,
            )
            return True
        except Exception:
            return False
