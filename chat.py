"""Chat with GPT in the terminal. Run: uv run chat.py"""
from openai import OpenAIError

import gpt


def main() -> None:
    try:
        client = gpt.client()
    except OpenAIError as error:
        raise SystemExit(str(error)) from None
    system = {"role": "system", "content": "You are a helpful assistant."}
    messages = []
    print(f"Chatting with {gpt.model()}. Type 'exit' to stop.")
    while True:
        try:
            text = input("\nYou: ").strip()
        except (EOFError, KeyboardInterrupt):
            print()
            return
        if text.lower() in {"exit", "quit"}:
            return
        if not text:
            continue
        messages.append({"role": "user", "content": text})
        print("ChatGPT: ", end="", flush=True)
        try:
            # Only recent messages are sent to keep the request context bounded.
            reply = gpt.complete(client, [system, *messages[-9:]], limit=1000)
            print(reply)
        except OpenAIError as error:
            print(f"\nRequest failed: {error}")
            messages.pop()
            continue
        messages.append({"role": "assistant", "content": reply})


if __name__ == "__main__":
    main()
