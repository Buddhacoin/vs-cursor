# VS Cursor

**Describe an app in Russian or English. Try it in your browser. Download one HTML file.**

[Roadmap · Дорожная карта](ROADMAP.md) · [Try the demo](https://buddhacoin.github.io/vs-cursor/) · [Open weights](weights/model.json) · [Report a failure](https://github.com/Buddhacoin/vs-cursor/issues/new/choose) · [Русский](#по-русски)

VS Cursor is an independent VSotah research project. Our first experiment trains a tiny neural classifier from scratch to choose one of five hand-written apps. The templates produce the code. Version 0.1 cannot write arbitrary software or customize features. This public repository is separate from the private VSotah editor and VIS.

**Try** “Make a todo list”, “Counter”, “Calculator”, “Timer” or “Notes”. The apps have Russian controls. Inference runs locally. Preview data is temporary. Downloaded lists and notes use browser storage when available. Do not rely on them for important information.

## Run locally

Node.js 22+ · No npm install, API key or GPU required.

```sh
git clone https://github.com/Buddhacoin/vs-cursor.git
cd vs-cursor
node cli.mjs "Make a todo list" tasks.html
node --test tests/*.mjs
node evaluate.mjs
node train.mjs rebuilt.json
```

Open tasks.html in your browser. The CLI refuses to overwrite an existing file. To serve the demo locally, run `python3 -m http.server 8000 --bind 127.0.0.1` from the repository root and visit http://127.0.0.1:8000.

## Results and limitations

| Test | Result |
| --- | --- |
| Template choice, 50 supported prompts | 48 correct, 2 abstentions, 0 wrong |
| Unsupported prompts, 20 examples | 14 abstentions, 6 inappropriate selections |

These small, synthetic tests measure routing only. A matching template can still miss a requested feature. See the [model card](MODEL_CARD.md) for reproduction and limitations.

## Help build the next version

- Find a prompt outside these five apps that the model should decline.
- Add an English UI to one downloaded app and test keyboard navigation.
- Propose a sixth template with a standalone functional test.

[Contribute a test or patch](CONTRIBUTING.md) · [Open a pull request](https://github.com/Buddhacoin/vs-cursor/compare). If this experiment helps you, star the repository to follow its progress.

## По-русски

**[Дорожная карта](ROADMAP.md)** · **[Открыть демо](https://buddhacoin.github.io/vs-cursor/)** · [Скачать веса](https://github.com/Buddhacoin/vs-cursor/releases/latest/download/model.json) · [Предложить улучшение](https://github.com/Buddhacoin/vs-cursor/issues/new/choose)

Введите «Сделай список задач», «Таймер», «Заметки», «Счётчик» или «Калькулятор». Нейросеть выберет один из пяти готовых шаблонов. Проверьте приложение в браузере и скачайте HTML. Предпросмотр временный, а в скачанных списках и заметках данные могут сохраняться в хранилище браузера. Запрос обрабатывается локально.

Долгосрочная цель — собственная модель для разработки приложений. Пока модель распознаёт тип приложения и не пишет произвольный код. На 50 синтетических примерах она 48 раз правильно выбрала шаблон и дважды воздержалась. Из 20 запросов за пределами возможностей отклонила 14, в остальных шести предложила неподходящий шаблон.

Помогите улучшить отказы, добавить новый шаблон или перевести интерфейс приложений. [Как участвовать](CONTRIBUTING.md). Если проект полезен, поставьте звезду на GitHub.

## License

Code, synthetic datasets and weights are released under [Apache-2.0](LICENSE).
