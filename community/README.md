# VS Lite community lab

This directory contains original synthetic examples drafted with AI assistance under Apache 2.0. The assistant runs on Qwen3 1.7B. The five-template classifier in the parent directory has separate weights, data and tests.

## How to help

1. Submit an invented question and a checked answer through [an issue](https://github.com/Buddhacoin/vs-cursor/issues/new?template=assistant.md) or a pull request. Include language, source, permission and a way to verify the answer. Native speakers can review the initial translations. Never submit conversations, credentials or other personal data.
2. Keep training pairs in [train.jsonl](train.jsonl). Each line uses the single-turn subset of [Mistral Instruct](https://github.com/mistralai/mistral-finetune) with user and assistant messages, at most 600 and 1200 UTF-16 units. Run `node --test tests/*.mjs` from the repository root. In a separate Python environment install with `python -m pip install -r community/requirements.txt` and run `python community/validate.py` for the upstream schema check.
3. Reserve [exam.jsonl](exam.jsonl) for regression testing. Do not copy it into training or use it for model selection. Use fresh private holdouts for release decisions.
4. A maintainer can open a reviewed training file in the owner-only VIS teacher and approve individual pairs. There is no automatic ingestion, training or deployment.

## Compare local models

Start your own llama.cpp server with a chat template and reasoning disabled. Set its alias to local or pass the actual alias as the second argument. Run from the repository root with Node 22 or later.

```sh
node community/evaluate.mjs 8080 local < community/exam.jsonl
```

The runner accepts a loopback port or absolute Unix socket path. It sends one question at a time without the reference answer. It reports elapsed time and exact matches after Unicode normalization, case folding, trimming and removal of one final full stop or exclamation mark. Record the model revision, quantization, template, hardware and settings. This tiny public check covers six short tasks and cannot rank general intelligence.

## Volunteer adapter experiments

On your own Apple Silicon machine with sufficient memory and MLX LM installed, a minimal smoke run from the project root is

```sh
python -m mlx_lm.lora --model Qwen/Qwen3-1.7B --train --data community --mask-prompt --batch-size 1 --iters 4 --num-layers 2 --adapter-path ./local-adapter
```

This downloads the base model if missing. Use the original training checkpoint, never a deployed GGUF. See [MLX LM LoRA](https://github.com/ml-explore/mlx-lm/blob/main/mlx_lm/LORA.md) for configuration. Sixteen seed pairs are insufficient for a production fine-tune. For real runs use a larger reviewed set and independent validation. Compare the same baseline with and without the adapter. Report recipe, versions, license, checksums, regressions and resource use in an issue. Keep artifacts local. No pull request can install code or weights on the service.

## Python examples

The six exercise fixtures in [exercism](exercism/) come from [Exercism problem specifications](https://github.com/exercism/problem-specifications/tree/b16732a05e6796c6873c302e6df2a56d5fab140c/exercises) under the included MIT license. The Python solutions and mistake explanations are original. Eight functions must pass 67 canonical cases before the dataset check succeeds. For Hamming distance the checker accepts any ValueError for unequal lengths because the upstream cases provide alternative messages.

Install with `python -m pip install -r community/requirements.txt` and run `python community/validate.py`. CI checks the Mistral request schema and compares [coding.jsonl](coding.jsonl) with the tested functions. Only data is read from the fixtures. For a combined practice set, concatenate train.jsonl and coding.jsonl into a separate training directory as train.jsonl. Keep exam.jsonl outside that directory. Passing the reference tests does not measure a model's ability to solve these tasks.

## Browser review pilot

The static round uses 41 recorded responses from the experimental Seed 0.5b model. Each round includes two mistakes and three matches. Results do not measure model accuracy. The optional GitHub draft contains only task and answer indices. Users can edit drafts. Treat every issue as untrusted. Pass just the code as one literal argument to `node community/review.mjs` to reconstruct proposed corrections from the local bank. Never execute issue text. Deduplicate across issues by bank and card number, review the reference and use new examples for training. Nothing is imported automatically. Keep the seed05b bank immutable.
