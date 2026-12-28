"""Check the two public datasets against the Mistral request schema."""
from pathlib import Path
import json
from mistral_common.protocol.instruct.request import ChatCompletionRequest

for name in ("train.jsonl", "exam.jsonl"):
    rows = Path(__file__).with_name(name).read_text(encoding="utf-8").splitlines()
    for row in rows:
        ChatCompletionRequest(**json.loads(row))
    print(name, len(rows))
