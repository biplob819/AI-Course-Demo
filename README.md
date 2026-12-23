# AI Course Demo: connect to GPT

Connect to an OpenAI GPT model from your terminal or Python. You need an OpenAI API key; create one at [platform.openai.com/api-keys](https://platform.openai.com/api-keys). Steps 1 to 5 are for Mac and Linux. On Windows, go to [Windows steps](#windows-steps-powershell).

```
AI-Course-Demo/
├── .env.example    template for your settings
├── .env            your settings and key (you create this; Git ignores it)
├── gpt.py          the shared connection to OpenAI
├── check.py        tests the connection
├── chat.py         a simple terminal chat
└── pyproject.toml  the Python packages needed
```

## Step 1: Get the code

```bash
git clone https://github.com/biplob819/AI-Course-Demo.git
cd AI-Course-Demo
```

## Step 2: Add your API key

```bash
cp .env.example .env
nano .env
```

Replace the value of `OPENAI_API_KEY` with your key. You can optionally change `OPENAI_MODEL`; it defaults to `gpt-4o-mini`. In nano, press Ctrl+O then Enter to save, and Ctrl+X to exit.

## Step 3: Call GPT without any code

Load your settings into this terminal window, then send a question:

```bash
set -a; source .env; set +a

curl -sS --max-time 60 https://api.openai.com/v1/chat/completions \
  -H "Authorization: Bearer $OPENAI_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"model":"'"${OPENAI_MODEL:-gpt-4o-mini}"'","messages":[{"role":"user","content":"Explain what a GPU does in simple terms"}],"max_tokens":200}'
```

The answer is in `choices` → `message` → `content`. To see only the answer, install [jq](https://jqlang.org) and add `| jq -r '.choices[0].message.content'` to the end.

## Step 4: Chat with GPT from the terminal

Install [uv](https://docs.astral.sh/uv/getting-started/installation/), which installs the Python packages for you. Then run:

```bash
uv run check.py
uv run chat.py
```

`check.py` sends a short test request and confirms the connection. In the chat, type `exit` to stop.

## Step 5: Use GPT in your own code

Create a file such as `my_app.py` in this folder and run it with `uv run my_app.py`:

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

Open **PowerShell** from the Start menu. You do not need WSL.

**1. Install Git and uv.** Then close PowerShell and open it again, so it can find them.

```powershell
winget install --id Git.Git -e --source winget
winget install --id astral-sh.uv -e --source winget
```

**2. Get the code**

```powershell
cd ~
git clone https://github.com/biplob819/AI-Course-Demo.git
cd AI-Course-Demo
```

**3. Add your API key.** Paste your key as the value for `OPENAI_API_KEY`, then save and close Notepad.

```powershell
Copy-Item .env.example .env
notepad .env
```

**4. Call GPT without any code.**

```powershell
Get-Content .env | Where-Object { $_ -match '^[A-Z_]+=' } | ForEach-Object { $name, $value = $_ -split '=', 2; Set-Item "Env:$name" $value.Trim() }

$body = @{ model = $env:OPENAI_MODEL; max_tokens = 200; messages = @(@{ role = "user"; content = "Explain what a GPU does in simple terms" }) } | ConvertTo-Json -Depth 5
$reply = Invoke-RestMethod -Method Post -Uri "https://api.openai.com/v1/chat/completions" -Headers @{ Authorization = "Bearer $env:OPENAI_API_KEY" } -ContentType "application/json" -Body $body -TimeoutSec 60
$reply.choices[0].message.content
```

**5. Chat with GPT from Python**

```powershell
uv run check.py
uv run chat.py
```

## If something goes wrong

| What you see | What to do |
|---|---|
| `401` or `403` | Check `OPENAI_API_KEY` for a typo or extra space. |
| `429` or a quota/billing error | Check your API usage, billing, and project limits in the OpenAI platform. |
| Timeout or connection error | Check your internet connection and try again. |
| You changed `.env` but the direct call uses the old value | Load your settings again: `set -a; source .env; set +a` on Mac or Linux, or the `Get-Content .env` line on Windows. |
| `cd: no such file or directory` or `Cannot find path` | Run `git clone` first, or you may already be inside the folder. Check with `pwd`. |
| `winget`, `git` or `uv` is not recognized | Close and reopen PowerShell. If it still fails, install from [git-scm.com](https://git-scm.com/downloads/win) or the [uv site](https://docs.astral.sh/uv/getting-started/installation/). |

## Keep your key safe

Never commit `.env` or paste your key into code, chat or screenshots. `.env` is ignored by Git.

The `claude-qwen` helper in this repository is a separate, Qwen-specific script; it does not use this GPT connection.
