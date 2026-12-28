"""Validate all training pairs locally and keep evaluation questions separate."""
from pathlib import Path
import json
from mistral_common.protocol.instruct.request import ChatCompletionRequest
from coding import build

root = Path(__file__).parent
seen = set()
for name in ("train.jsonl", "exam.jsonl", "coding.jsonl"):
    rows = [json.loads(row) for row in (root/name).read_text(encoding="utf-8").splitlines()]
    if name == "coding.jsonl" and rows != build():
        raise ValueError("Coding data differs from tested functions")
    for row in rows:
        ChatCompletionRequest(**row)
        question, answer = row["messages"]
        key = question["content"].strip().casefold()
        if key in seen or question["role"] != "user" or answer["role"] != "assistant":
            raise ValueError("Duplicate or unexpected role")
        seen.add(key)
    print(name, len(rows))
