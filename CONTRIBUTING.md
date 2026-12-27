# Contributing to VS Cursor

Try a synthetic prompt and report the expected template, actual result and version in an issue. Keep secrets and personal information out of public reports. Propose a use case and a test for each new template. Never train on the public evaluation split.

Fork, run `node --test tests/*.mjs` and `node evaluate.mjs`, and share before/after scores in a pull request. Include training instructions for changed weights. Submit only material you can contribute under Apache-2.0, with provenance. Keep the demo free of external analytics and remote scripts.

A maintainer reviews changes before release. Pull requests cannot deploy to VSotah or modify VIS.
