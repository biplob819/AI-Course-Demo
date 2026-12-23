"""Check that the OpenAI API key and selected model work. Run: uv run check.py"""
import sys

from openai import OpenAIError

import gpt

name = gpt.model()
try:
    response = gpt.client().chat.completions.create(
        model=name,
        messages=[{"role": "user", "content": "Say hello in five words."}],
        max_tokens=20,
    )
except OpenAIError as error:
    print(f"FAIL  OpenAI API: {error}")
    sys.exit(1)

print(f"OK    OpenAI API ({name})")
print(f"        GPT said: {response.choices[0].message.content or ''}")
