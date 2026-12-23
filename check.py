"""Check the OpenAI API connection. Run: uv run check.py"""
import sys

from openai import OpenAIError

import gpt

model = gpt.model()
try:
    reply = gpt.complete(
        gpt.client(),
        messages=[{"role": "user", "content": "Say hello in five words."}],
        limit=50,
    )
except OpenAIError as error:
    print(f"OpenAI API request failed: {error}")
    sys.exit(1)

print(f"OpenAI API connection successful ({model}).")
print(reply)
