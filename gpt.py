"""Shared connection to the OpenAI API. Import this from your app."""
import os
import sys
from getpass import getpass
from pathlib import Path

from dotenv import load_dotenv
from openai import OpenAI

load_dotenv(Path(__file__).with_name(".env"))


def client() -> OpenAI:
    key = os.getenv("OPENAI_API_KEY", "").strip()
    if not key and sys.stdin.isatty():
        try:
            key = getpass("OpenAI API key (hidden): ").strip()
        except (EOFError, KeyboardInterrupt):
            sys.exit("Cancelled.")
    if not key:
        sys.exit("OPENAI_API_KEY is empty. Set it in .env or your environment.")
    return OpenAI(api_key=key)


def model() -> str:
    return os.getenv("OPENAI_MODEL", "").strip() or "gpt-4o-mini"
