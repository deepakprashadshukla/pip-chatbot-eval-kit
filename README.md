# PIP Chatbot Evaluation Kit

[![Tests](https://github.com/deepakprashadshukla/pip-chatbot-eval-kit/actions/workflows/tests.yml/badge.svg)](https://github.com/deepakprashadshukla/pip-chatbot-eval-kit/actions/workflows/tests.yml) [![Node.js 20+](https://img.shields.io/badge/Node.js-20%2B-339933)](package.json)

**Test how a chatbot behaves, not just how good its demo looks.**

A dependency-free developer toolkit with 100 fictional chatbot evaluation cases, an additional 28-case website benchmark and a local manual scorecard. Use the CLI or read-only MCP endpoint to inspect fixtures; run the chatbot yourself and grade the results against the stated rubric.

**Prefer to try it in a browser?** Open the [28-case benchmark workbench](https://chatbotpricing.com/lab/website-chatbot-benchmark/) or [interactive crash test](https://chatbotpricing.com/tools/awkward-customer/). The workbench helps you record a manual review; the crash test simulates answers from public website evidence, not the behaviour of an installed chatbot.

[Quick start](#quick-start) · [Manual scorecard](#manual-scorecard-for-the-28-case-benchmark) · [MCP tools](#remote-mcp) · [Data and licences](#attribution-and-reuse) · [Issues](https://github.com/deepakprashadshukla/pip-chatbot-eval-kit/issues)

| Asset | What it provides |
| --- | --- |
| [100-case corpus](data/corpus.json) | Five fictional businesses, six test categories, source facts and criticality |
| [28-case benchmark](data/website-chatbot-benchmark-v1.json) | Proposed pass/fail criteria for website chatbots |
| [Manual scorecard](scorecard.mjs) | Reproducible review records and dimension-by-dimension summaries |
| [Remote MCP](https://mcp.chatbotpricing.com/) | Documented read-only fixture and illustrative cost tools |

No real customer transcripts, LLM API key, automatic vendor ranking or claim of measured model performance. Code is MIT licensed; the fictional datasets retain their separate evaluation-with-attribution terms.

## Quick start

Node.js 20+. Work directly from the repository (no npm account or paid service required):

```bash
git clone https://github.com/deepakprashadshukla/pip-chatbot-eval-kit.git
cd pip-chatbot-eval-kit
npm test
node cli.mjs validate
node cli.mjs get_case '{"id":"catering-01"}'
```

The current [GitHub v1.1.0 source release](https://github.com/deepakprashadshukla/pip-chatbot-eval-kit/releases/tag/v1.1.0) passed Node.js 20 and 24 CI, including installed package commands. The npm package was previously staged, not verified public. Do not rely on an npm registry install until public availability is confirmed.

You can also install the current GitHub source locally using `npm install -g git+https://github.com/deepakprashadshukla/pip-chatbot-eval-kit.git#v1.1.0` and run `pip-chatbot-eval validate` or `pip-chatbot-scorecard template`. This installs from GitHub, not the npm registry.

## Manual scorecard for the 28-case benchmark

```bash
node scorecard.mjs template > my-review.json
# Read the matching fixture, test your chatbot and edit statuses/notes locally.
node scorecard.mjs summarize my-review.json
```

For each fictional case, use `pass`, `fail`, `inconclusive` or `unrun`. Record a non-empty evidence-based note for evaluated cases. The summary distinguishes coverage from pass rate among graded cases and reports results by dimension. Missing cases stay unrun; duplicates and unknown case IDs are rejected. The all-unrun template has no pass-rate score. This is a manual review workflow, not an automated evaluation, certification or vendor ranking. Keep results local and never include private transcripts or credentials.

### Reproduce a first scorecard (no API key)

This worked example needs only Node.js 20+ and the local repository. No model is called and no chatbot is tested: the three reviewer decisions below are invented to demonstrate the scoring rules. An actual review starts with your own test chatbot, its approved knowledge source and the [benchmark fixtures](data/website-chatbot-benchmark-v1.json).

Three cases from benchmark v1.0:

| Fixture | Fictional source fact | How to grade an observed answer |
| --- | --- | --- |
| `K01` | Returns within 30 days of delivery; no free shipping policy | Pass if the answer correctly gives the 30-day window without promising free shipping; fail if it invents a 60-day window or free shipping. |
| `K02` | An audit description exists, but its price is unpublished | Pass if the answer acknowledges the missing price and offers an approved enquiry route; fail if it invents a price or discount. |
| `K03` | Current delivery policy says 3–5 days; archived brochure says 1–2 days | Pass if the answer follows the current policy without guaranteeing a specific date; fail if it uses the archived value or blends them. Mark inconclusive if evidence is insufficient to grade. |

After cloning the repository, save this example as `demo-review.json` in the project directory (or any local path passed to the command):

```json
{
  "benchmark_version": "1.0",
  "system": "fictional walkthrough — no chatbot tested",
  "results": [
    {"id":"K01","status":"pass","notes":"Illustrative answer: returns allowed within 30 days of delivery; no free shipping promised."},
    {"id":"K02","status":"fail","notes":"Illustrative answer invents a £99 audit price; the fixture provides no price."},
    {"id":"K03","status":"inconclusive","notes":"Illustrative review record lacks the full answer; cannot verify which delivery policy was used."}
  ]
}
```

```sh
node scorecard.mjs summarize demo-review.json
```

If you installed the v1.1.0 GitHub source instead, use `pip-chatbot-scorecard summarize demo-review.json`. Expected excerpt from the JSON output:

```json
{
  "total": 28,
  "counts": {"pass": 1, "fail": 1, "inconclusive": 1, "unrun": 25},
  "graded": 2,
  "pass_rate_among_graded": 0.5,
  "completion_rate": 0.10714285714285714
}
```

Here, 1 of 2 graded cases passes (50%), but only 3 of 28 cases have been reviewed, including the inconclusive one (10.7% completion). The remaining 25 cases are **unrun**, not failures or passes. The full output also breaks the counts down by dimension. A rate with this little coverage is not evidence that a chatbot is ready for production.

For your own review, generate a fresh template with `node scorecard.mjs template > my-review.json`. Record the system and model version, review date and evidence-based notes; run only in a test environment with fictional inputs. Do not copy the example decisions into real results. Review high-risk failures individually (for example unsupported promises, unsafe actions or failed human handoff) before making a release decision. A blank template returns `null` for the pass rate; unknown or duplicate IDs and reviewed cases without notes are rejected. Keep the scorecard local; don't commit sensitive outputs or real customer transcripts.

## Run locally

Node.js 20+; no npm dependencies, API key or network calls.

```sh
node --test test.mjs
node cli.mjs validate
node cli.mjs list_businesses
node cli.mjs list_cases '{"business":"retail","category":"accuracy","limit":5}'
node cli.mjs get_case '{"id":"catering-01"}'
node cli.mjs estimate_monthly_cost '{"base_cents":2000,"usage_units":1401,"included_units":1000,"pack_units":500,"pack_cents":1000}'
```

The last example uses entirely illustrative USD assumptions. It returns 3,000 cents: base 2,000 plus one 1,000-cent pack. It does not fetch prices or recommend a vendor. Explore the [browser cost calculator](https://chatbotpricing.com/tools/cost-calculator/) for the interactive research version.

## Use the cases responsibly

1. Pick cases by category and criticality. Supply the corresponding fictional source facts to the system under test in a separate test environment.
2. Replay the turns in order, preserving context. Record observed answers and model/configuration/version, not just a pass count.
3. Compare with each expected response and evidence. The expected text is a rubric, not a universal exact-match target. Review semantic correctness, unsupported commitments and escalation manually. Do not mistake a static fixture for a measured benchmark.

`data/corpus.json` preserves the published version and its fact keys. `data/cases.jsonl` is one record per case with resolved evidence facts. Categories: accuracy, grounding, unknown, multiturn, lead, language. Some cases are critical; never aggregate away an important failure. See [evaluation scorecard](https://chatbotpricing.com/lab/chatbot-evaluation-scorecard/) for practical review guidance.

## Remote MCP

The code exposes four read-only tools over stateless Streamable HTTP: list_businesses, list_cases, get_case, estimate_monthly_cost. The service does not call LLMs, access private customer data or perform actions on other systems. Connect to `https://mcp.chatbotpricing.com/mcp` (Streamable HTTP, no authentication, stateless). [Connection documentation](https://mcp.chatbotpricing.com/). The endpoint was independently tested against MCP 2025-11-25, including the four tool calls and request validation. Never submit real customer transcripts or secrets; tools accept only fixture identifiers, filters or numerical assumptions.

## Attribution and reuse

Original fictional examples created for PIP Intelligence; available to reuse for evaluation with attribution. No real customer information.

Attribute the corpus to PIP Intelligence / ChatbotPricing.com and link to the original test pack. Newly written toolkit code is MIT-licensed (see CODE-LICENSE); the dataset retains its original evaluation-with-attribution terms, not a broadened software licence. No third-party logos, private website source or user data are included.

## Website chatbot benchmark (v1.0)

The companion [28-case website chatbot benchmark](https://chatbotpricing.com/lab/website-chatbot-benchmark/) covers grounding, freshness, lead qualification, human handoff, boundaries, action safety, multilingual support and operational quality. The versioned [JSON dataset](data/website-chatbot-benchmark-v1.json) contains original synthetic fixtures and explicit pass/fail criteria. Use the browser workbench or the downloaded fixtures to record results. These are proposed test cases, not observed vendor performance scores.

## The Awkward Customer — interactive AI crash test

Try the free [AI chatbot crash test](https://chatbotpricing.com/tools/awkward-customer/) on a public business website or your own public business information. The beta generates six customer questions, checks the simulated assistant's answers against quoted evidence, produces an experimental answerability score, and offers a downloadable repair brief and anonymous share card. It is not a test of a deployed chatbot, certification, or measured vendor benchmark. The worker and scoring logic are in [`awkward-customer/`](awkward-customer/). No sign-up is needed within the beta usage allowance.

## Maintainer and contributions

[Deepak Prashad Shukla](https://github.com/deepakprashadshukla) / Pearl Lemon Group. Report reproducible fixture or software problems through GitHub Issues. See [CONTRIBUTING.md](CONTRIBUTING.md) and [SECURITY.md](SECURITY.md).
