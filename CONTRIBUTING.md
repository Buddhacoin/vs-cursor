# Как помочь / Contributing

1. Попробуйте запрос без личных данных. При неожиданном выборе откройте Issue с запросом, ожидаемым шаблоном, результатом и версией. Не публикуйте секреты и чужой код.
2. Для нового шаблона предложите сценарий, ограничения и способ проверки. Для исправления модели добавьте отдельный тест на регрессию. Не переносите тестовые запросы в обучение.
3. Создайте форк, проверьте `node --test tests/*.mjs` и `node evaluate.mjs`, приложите результаты до и после в Pull Request. Изменения весов должны воспроизводиться из открытых данных и кода.
4. Присылайте только собственные или разрешённые материалы с ясным происхождением под Apache-2.0. Не подключайте к демо внешнюю аналитику, неизвестные скрипты или сетевые API.

## English

Try a synthetic prompt and report the expected template, actual result and version in an issue. Keep secrets and personal information out of public reports. Propose a use case and a test for each new template. Never train on the public evaluation split.

Fork, run `node --test tests/*.mjs` and `node evaluate.mjs`, and share before/after scores in a pull request. Include training instructions for changed weights. Submit only material you can contribute under Apache-2.0, with provenance. Keep the demo free of external analytics and remote scripts.

A maintainer reviews changes before release. Pull requests cannot deploy to VSotah or modify VIS.
