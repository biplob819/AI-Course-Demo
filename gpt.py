"""Shared connection to the OpenAI API. Import this from your app."""
import os
from pathlib import Path

from dotenv import load_dotenv
from openai import OpenAI, OpenAIError

load_dotenv(Path(__file__).with_name(".env"))


def api_key() -> str:
    value = os.getenv("OPENAI_API_KEY", "").strip()
    if not value:
        raise OpenAIError("Set OPENAI_API_KEY in .env or your shell before running.")
    return value


def client() -> OpenAI:
    return OpenAI(api_key=api_key())


def model() -> str:
    return os.getenv("OPENAI_MODEL", "gpt-4o-mini").strip() or "gpt-4o-mini"


def complete(connection: OpenAI, messages: list[dict[str, str]], limit: int) -> str:
    response = connection.chat.completions.create(
        model=model(), messages=messages, max_completion_tokens=limit
    )
    return response.choices[0].message.content or ""
