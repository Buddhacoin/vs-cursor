# VS Cursor 0.1 · model card

**Task.** Route a single short Russian or English prompt to todo, counter, calculator, timer or notes. The CLI and web demo render a fixed app from src/apps.mjs. No instructions are passed to generated JavaScript. No pretrained model, private repository, real user conversation or external inference API is used.

**Training.** 150 synthetic examples written by an AI agent, 30 per class. Lowercase character 3–5 grams including word boundaries, ё normalized to е. Sparse binary inputs divided by the square root of the known feature count, 16 tanh units, five softmax outputs, 92,816 trainable numbers. Random seed 71, 40 epochs of stochastic gradient descent, learning rate 0.15. JSON includes training-derived class cues. The router abstains below 0.55 or with fewer than two matching class-specific five-grams. Scores are uncalibrated. Input limit 500 UTF-16 units.

**Evaluation.** A separate agent wrote the 50 synthetic prompts in data/test.json without access to the training set. The test is now public. Correct choices out of ten for each class were 10, 8, 10, 10, 10 respectively. Both abstentions were counters. The 20 out-of-scope examples were prepared during development after observing failures. They are regression probes, not a blind benchmark. Six unsupported prompts still receive templates. No accuracy claim about general code generation, security, multilingual performance or real-world software follows.

**Reproduction.** Run node train.mjs rebuilt.json, then compare with weights/model.json. The reference run used Node 26.0.0. Floating point differences may occur on other runtimes. Run node evaluate.mjs for the bundled checkpoint. Future comparisons should use fresh held-out prompts, explicit abstentions and functional tests of the apps.

**SHA-256** `a56f2d146c474e740e0f5f3090501e11eb5b17a8fe555f2de2c3c65eb4af94b1`

**License.** Apache-2.0 for weights, code and synthetic data.

## Twittli dialogue preview

The chat loads weights/seed/dialogue.safetensors, a separate 105,728-parameter byte transformer trained from random initialization on samples of [Wikimedia Wikipedia](https://huggingface.co/datasets/wikimedia/wikipedia), arithmetic, and 47 short conversational examples. Source attribution and article links are in weights/seed/sources.json. The dataset has its own sharing and attribution terms. See [CC BY-SA](https://creativecommons.org/licenses/by-sa/3.0/). The chat performs local greedy inference. It supports a few greetings and two- or three-digit addition, with limited context, frequent errors and no general reasoning. Low confidence may produce a UI status. The Scout exercise remains a separate experiment.
