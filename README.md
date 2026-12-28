<div align="center">
  <img src="assets/cursor.svg" alt="VS Cursor" width="104">
  <h1>VS Cursor</h1>
  <p><strong>Chat and code with AI models.</strong></p>
  <p>Open weights · Local inference · Apache 2.0</p>
  <p><a href="https://buddhacoin.github.io/vs-cursor/"><b>Try the live demo</b></a> &nbsp; / &nbsp; <a href="https://github.com/Buddhacoin/vs-cursor/releases/download/v0.1.0/model.json">Download weights</a> &nbsp; / &nbsp; <a href="https://vsotah.net/ai/cursor">Explore VSotah</a></p>
</div>

## Train Twittli as you build

**Can your pet pick the next block before you do?** Build a riverside path with alternating wood and stone. Once your pet catches on, switch to brick. Watch how many guesses it takes to break the old habit.

[![Twittli concept art — a builder and their AI pet by the bridge](assets/twittli.webp)](https://twittli.com/)

**[Play Twittli](https://twittli.com/)** · [Explore the game client](https://github.com/Buddhacoin/twittli) · [Read the trainer](src/dialogue.mjs) · [Reproduce the experiment](tests/builder.test.mjs)

1. Sign in, open **Menu → Pet → Train Twittli** and select **Start training**.
2. Place blocks by hand. The first sets the context. After that, each accepted placement tests the previous guess before updating the weights.
3. Check your score under **Pet**, try the predicted material or change the pattern. Pause or reset whenever you like.

**По-русски** — откройте [игру](https://twittli.com/?lang=ru) и выберите **Меню → Питомец → Обучение Twittli → Включить обучение**. Попробуйте научить питомца чередовать дерево и камень. Сколько раз он угадает следующий блок из десяти?

Twittli is the model behind the browser chat and the pet in the game of the same name. VS Cursor is the workspace for chat and coding. Six materials use six digit tokens from the same Twittli checkpoint as the browser chat. The server updates a private copy of 384 output weights per player using the last material as context. Automatic copies are excluded. Your weights and score stay on the game server until you reset them. This trains material prediction only. The public chat checkpoint stays unchanged.

## Browser lab

**[Chat with VS Cursor in your browser](https://buddhacoin.github.io/vs-cursor/?chat=1)** · [Вырастить Следопыта](https://buddhacoin.github.io/vs-cursor/?game=1)

The browser chat uses the [Twittli dialogue checkpoint](weights/seed/dialogue.safetensors) for short exchanges and addition. The separate Следопыт game uses a [reading checkpoint](weights/seed/reading.safetensors) for location questions. Each game starts from the published checkpoint. Three verified lessons update 7,936 attention and output weights locally. The same ten other tasks measure performance before and after. Training can reduce accuracy. Challenge links include only a scenario number and self-reported score. No private chat data or model updates are uploaded. The original model.json download above is the separate app router.

**[Help improve VS Lite](community/)** · Review multilingual examples, contribute a correction or test a local assistant. The open weights linked above belong to the five-template router.

---

# VS Cursor — Technology Should Belong to the People

Artificial intelligence is one of humanity’s greatest achievements. Yet today, we are witnessing a paradox: technologies that were meant to expand the boundaries of human potential are themselves becoming instruments of restriction.

Major technology corporations, such as Anthropic, that once promised to change the world for the better are restricting access to their products, blocking users, and building digital borders. People who have spent years mastering these technologies, helping improve them, creating projects, and building businesses have become dependent on corporate decisions.

In an era of unprecedented technological progress, a person’s right to benefit from its achievements can depend on their country of residence, corporate policies, or the decision of an algorithm.

**This is not the future we want to see.**

Artificial intelligence was not born within the walls of a single corporation. It is the result of decades of scientific research, the collective efforts of millions of people, and knowledge accumulated by humanity over generations.

We believe that true technological evolution happens not behind closed corporate doors, but wherever people freely exchange knowledge, experiment, make mistakes, create, and build upon each other’s ideas.

That is why we created **VS Cursor** and released our model on GitHub.

We are not simply providing access to another AI tool. We are sharing the technology itself. You can download the model weights, explore the training examples, experiment, modify the model, and build your own projects on top of it.

Even if our servers cease to exist one day, the technology will remain in your hands.

We understand that developing artificial intelligence requires enormous resources. We are not against the commercialization of technology, but there is a fundamental difference between commercialization and monopolization. People should have the freedom to choose rather than become prisoners of someone else’s technological infrastructure.

We want every student from a small town, every independent developer, every scientist, and every curious mind — regardless of geographical location or financial circumstances — to have the opportunity to become not just a consumer of technology, but an active participant in its evolution.

Today, we are taking our first step. There is still a great deal of work, experimentation, and discovery ahead. And we want to embark on this journey together with the open community.

**While others build walls, we choose to open doors.**

## Start small. See the whole thing work.

Type **“Make a todo list”** in the [playground](https://buddhacoin.github.io/vs-cursor/playground.html). Try the result, download a single HTML file and open it offline.

| Tasks | Counter | Calculator | Timer | Notes |
| :---: | :---: | :---: | :---: | :---: |
| Make a list | Count clicks | Add and divide | Start a countdown | Save a thought |

**What the model does.** A small neural network trained from scratch reads an English or Russian request and selects one of five hand-written templates. All controls are in English. Version 0.1 cannot write arbitrary code or add custom features.

The demo runs inference in your browser. Preview data is temporary. Downloaded lists and notes use browser storage when available. Keep important information elsewhere.

## Run it yourself

Node.js 22 or later. No package install, API key or GPU required.

```sh
git clone https://github.com/Buddhacoin/vs-cursor.git
cd vs-cursor
node cli.mjs "Make a todo list" tasks.html
```

Open `tasks.html` in your browser. The CLI will never overwrite an existing file. To serve the playground locally, run `python3 -m http.server 8000 --bind 127.0.0.1` and open http://127.0.0.1:8000/playground.html.

## Check our work

| Synthetic evaluation | Correct | Abstained | Wrong selection |
| --- | ---: | ---: | ---: |
| 50 supported requests | 48 | 2 | 0 |
| 20 unsupported requests | — | 14 | 6 |

Those six mistakes matter. A confident answer can be less useful than an honest refusal. These tests measure template selection only. See the [model card](MODEL_CARD.md) for limitations and the [training examples](data/train.json) for provenance.

```sh
node --test tests/*.mjs
node evaluate.mjs
node train.mjs rebuilt.json
```

## Bring us a prompt that breaks it

A single good example can reveal a problem that dozens of passing tests miss. [Share a synthetic example](https://github.com/Buddhacoin/vs-cursor/issues/new/choose) with the expected and actual result. Or [submit a patch](CONTRIBUTING.md) with a test that fails before your change and passes afterward.

Please keep private code, personal data and credentials out of public reports.

**VS Cursor** is an independent research project from [VSotah](https://vsotah.net/ai/cursor). This repository contains the open experiment. Code, synthetic examples and weights are available under [Apache 2.0](LICENSE).
