---
license: other
language:
- en
tags:
- synthetic
- chatbot
- evaluation
- regression-testing
- grounding
configs:
- config_name: default
  data_files:
  - split: test
    path: data/cases.jsonl
---

# PIP Chatbot Evaluation Cases

A public set of authored, fictional regression fixtures for testing website chatbots. The source version 2026-11-26-v1 contains 100 cases across five invented businesses: catering, property, retail, hospitality and digital agency.

**Source:** [Chatbot Pricing test pack](https://chatbotpricing.com/lab/chatbot-test-pack/) · [Evaluation toolkit and code](https://github.com/deepakprashadshukla/pip-chatbot-eval-kit) · [Evaluation scorecard](https://chatbotpricing.com/lab/chatbot-evaluation-scorecard/).

## Intended use

Replay the turns in order against a system under test, with the corresponding fictional business facts provided separately. Record the observed answer and system version; compare against the expected rubric and evidence. Review accuracy, grounding, handling unknowns, multi-turn continuity, lead handling and language. Do not ignore a critical failure because the aggregate score is high.

These are authored fixtures, **not** real customer conversations, a live benchmark, a measured vendor ranking, training labels derived from human participants, or evidence of PIP product performance.

## Structure

Each case provides a unique ID, business identifiers, category, ordered turns, an expected response rubric, evidence keys, evidence facts, a critical flag, fixture version and source URL. Evidence facts are represented as a stable list of key/value records for dataset viewer compatibility; the source corpus is also included in `fixtures/corpus.json`.

## License and attribution

Original fictional examples created for PIP Intelligence; available to reuse for evaluation with attribution. No real customer information. Attribute PIP Intelligence / ChatbotPricing.com and link to the original test pack. The dataset does not inherit the separate MIT code license. See DATA-LICENSE.

Do not mistake these fixtures for a model benchmark or submit real customer information.
