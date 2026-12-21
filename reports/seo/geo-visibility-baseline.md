# GEO / AI-visibility baseline

Date: 2026-02-14 · This is a measurement framework and a starting record, not a claim of visibility.

## What was implemented for generative search

1. **One unambiguous entity.** `Organization` (TruPaid Billing LLC, alternate names, logo, phone, email,
   postal address) + `WebSite` + `ProfessionalService` in a single `@id`-linked graph on every page.
   `sameAs` is intentionally omitted until verified official profile URLs exist.
2. **Self-contained answers.** Percentages/method: https://trupaidbilling.com/faq.html — each question in `src/lib/faq.ts` opens with
   a direct definition and is rendered as an independent block, so retrieving a single section still
   yields a complete answer.
3. **Visible/structured-data parity.** The same questions are the only FAQPage markup on that URL.
4. **Source transparency.** `/guides` links CMS NCCI, HHS HIPAA, CMS Medicare and CAQH; `/security`
   links HHS HIPAA. Guides carry an explicit "general information, not advice" note.
5. **Crawl access for answer engines.** `robots.txt` explicitly allows GPTBot, OAI-SearchBot,
   ChatGPT-User, ClaudeBot, Claude-User, PerplexityBot, Google-Extended, Applebot-Extended, Amazonbot,
   meta-externalagent and cohere-ai — a deliberate visibility decision that can be reversed in one line.
6. **Original operational content** (transition risk, ownership table, onboarding limits) rather than
   generic summaries, which is what answer engines tend to cite.

## Baseline query set (record results monthly)

| # | Query | Platform tested | TruPaid mentioned? | Cited URL | Answer accurate? | Competitors seen | Date | Notes |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | What is medical billing? | (to record) | | | | | | |
| 2 | What does a medical billing company do? | | | | | | | |
| 3 | What is revenue cycle management? | | | | | | | |
| 4 | Medical billing vs medical coding | | | | | | | |
| 5 | Why are medical claims denied? | | | | | | | |
| 6 | How to reduce claim denials | | | | | | | |
| 7 | Accounts receivable in medical billing | | | | | | | |
| 8 | Outsourced vs in-house medical billing | | | | | | | |
| 9 | What should a practice look for in an RCM company? | | | | | | | |
| 10 | Switching medical billing companies | | | | | | | |
| 11 | Physical therapy billing services | | | | | | | |
| 12 | Medical billing company Connecticut | | | | | | | |

Platforms to check where available: Google AI Overviews, Bing/Copilot, ChatGPT search, Perplexity,
Gemini, Claude (web). Record only what is actually observed.

## Honest limitations

- **No AI visibility data was collected in this environment.** Measuring these platforms requires a
  browser session and an account on each; neither is available here, and automated scraping would
  conflict with their terms. The table above is intentionally empty so it can be filled from real sessions.
- Ranking or citation in any AI answer is never guaranteed and is not claimed.
- `llms.txt` was **not** implemented: it is not an adopted standard and no major platform documents
  support for it. Crawl access, structured data and clear content were prioritised instead.

## How to record a row

1. Run the query on the platform in a clean session (not signed in where possible).
2. Note whether TruPaid is named, and if so which URL is cited.
3. Check the description is factually right (services, location, contact details).
4. List competitor brands present.
5. Save a screenshot as evidence next to the row date.
