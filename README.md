# GPT API Demo

Connect to an OpenAI GPT model using your API key. The project uses the official
OpenAI API and Python SDK.

```
├── .env.example  template for your settings
├── .env          your settings and API key (you create this; Git ignores it)
├── gpt.py        shared OpenAI API client
├── check.py      tests the API key and model
├── chat.py       a simple terminal chat
└── pyproject.toml
```

## 1. Get the code

```bash
git clone https://github.com/biplob819/AI-Course-Demo.git
cd AI-Course-Demo
```

## 2. Add your API key

For a one-time connection, skip the file setup and run the commands in step 3.
Each script prompts for a hidden key in the terminal if no key is configured.
The prompt does not save your key.

To reuse a key across runs, set OPENAI_API_KEY in your environment or use the
local .env file described below.

Create an API key at [OpenAI API keys](https://platform.openai.com/api-keys).
API usage may require billing to be set up separately from a ChatGPT subscription.

```bash
cp .env.example .env
nano .env
```

Set `OPENAI_API_KEY` to your key. `OPENAI_MODEL` defaults to `gpt-4o-mini`;
change it to another model available to your account if you prefer. Save with
Ctrl+O, Enter, then Ctrl+X.

## 3. Test the connection and chat

Install [uv](https://docs.astral.sh/uv/getting-started/installation/), then run:

```bash
uv run check.py
uv run chat.py
```

`check.py` should report `OK OpenAI API`. In the chat, type `exit` to stop.

## 4. Use GPT in your own code

Create `my_app.py` in this folder and run it with `uv run my_app.py`:

```python
import gpt

reply = gpt.client().chat.completions.create(
    model=gpt.model(),
    messages=[{"role": "user", "content": "Give me three names for a coffee shop"}],
    max_tokens=200,
)
print(reply.choices[0].message.content)
```

## Windows steps (PowerShell)

Install Git and uv, then close and reopen PowerShell:

```powershell
winget install --id Git.Git -e --source winget
winget install --id astral-sh.uv -e --source winget
```

Clone the project:

```powershell
cd ~
git clone https://github.com/biplob819/AI-Course-Demo.git
cd AI-Course-Demo
```

Create `.env`, enter your key, and save:

```powershell
Copy-Item .env.example .env
notepad .env
```

Then run:

```powershell
uv run check.py
uv run chat.py
```

## Troubleshooting

| What you see | What to do |
|---|---|
| `401` or `Incorrect API key` | Check `OPENAI_API_KEY` for a typo or extra space. |
| `429` or a quota/billing error | Check your API billing and usage limits in the OpenAI platform. |
| Model not found or access denied | Set `OPENAI_MODEL` to a model available to your API account. |
| `OPENAI_API_KEY is empty` | Add your key to `.env` in the project folder. |
| `uv` is not recognized | Install uv and reopen your terminal. |

## Keep your key safe

Never commit `.env` or paste your API key into code, chat, or screenshots.
Keep the key private and revoke it if it is exposed.
