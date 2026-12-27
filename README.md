<div align="center">
  <img src="assets/cursor.svg" alt="VS Cursor" width="104">
  <h1>VS Cursor</h1>
  <p><strong>AI you can take with you.</strong></p>
  <p>Open weights · Local inference · Apache 2.0</p>
  <p><a href="https://buddhacoin.github.io/vs-cursor/"><b>Try the live demo</b></a> &nbsp; / &nbsp; <a href="https://github.com/Buddhacoin/vs-cursor/releases/download/v0.1.0/model.json">Download weights</a> &nbsp; / &nbsp; <a href="https://vsotah.net/ai/cursor">Explore VSotah</a></p>
</div>

---

## What happens if the service disappears tomorrow?

You should still be able to open your project, run the model and build something new.

People invest months learning a tool. They teach with it, build businesses around it and share what they discover. A change in pricing, access or policy can put all that work out of reach overnight.

We started VS Cursor because we want the people who help AI improve to share in what it becomes. For our first release, you can download the weights, read every training example and reproduce the experiment on an ordinary laptop. Keep a copy. Teach a class with it. Ship your own version. If our servers go away, your copy still works.

Training costs money. So does hosting. We believe people can choose to pay for powerful hosted tools while keeping the freedom to run and improve open releases themselves.

## Start small. See the whole thing work.

Type **“Make a todo list”** in the [playground](https://buddhacoin.github.io/vs-cursor/). Try the result, download a single HTML file and open it offline.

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

Open `tasks.html` in your browser. The CLI will never overwrite an existing file. To serve the playground locally, run `python3 -m http.server 8000 --bind 127.0.0.1` and open http://127.0.0.1:8000.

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
