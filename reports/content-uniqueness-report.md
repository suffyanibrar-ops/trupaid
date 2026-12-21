# Content uniqueness report

Generated 2026-12-21T16:21:34.180Z
Corpus compared: **47 documents** with at least 60 words.

## Verdicts

| Check | Finding | Build policy |
| --- | --- | --- |
| Exact duplicate documents | 0 | Build failure unless approved |
| Very high similarity (≥0.9) | 0 | Review warning |
| High similarity (0.8–0.9) | 0 | Review warning |
| Moderate similarity (0.65–0.8) | 0 | Report only |
| Repeated section blocks | 0 | Review warning |
| Specialty pages flagged as templated | 0 | Build failure |
| Keyword conflicts | 0 | Build failure |
| Duplicate titles | 0 | Build failure |
| Duplicate descriptions | 0 | Review warning |
| Duplicate H1s | 0 | Review warning |
| Thin pages | 26 | Report only |
| Broken internal links | 0 | Build failure |
| Canonical issues | 0 | Build failure |

## Most similar page pairs

| Page A | Page B | Combined | Jaccard | Cosine | Severity | Approved |
| --- | --- | --- | --- | --- | --- | --- |
| — | — | — | — | — | — | — |

## Specialty uniqueness

Similarity is measured **after stripping the specialty name**, so a page that only swaps
"Cath Lab" for "Dermatology" scores near 100% and is flagged as templated.

| Specialty page | Distinctive token ratio | Closest other specialty | Similarity after name strip | Verdict |
| --- | --- | --- | --- | --- |
| `/specialties/physical-therapy` | 3% | `/specialties/occupational-therapy` | 14.8% | distinct |
| `/specialties/occupational-therapy` | 4% | `/specialties/physical-therapy` | 14.8% | distinct |
| `/specialties/endocrinology` | 16% | `/specialties/internal-medicine` | 8.8% | distinct |
| `/specialties/internal-medicine` | 13% | `/specialties/endocrinology` | 8.8% | distinct |
| `/specialties/behavioral-health` | 13% | `/specialties/mental-health` | 4.9% | distinct |
| `/specialties/mental-health` | 13% | `/specialties/behavioral-health` | 4.9% | distinct |
| `/specialties/ophthalmology` | 19% | `/specialties/podiatry` | 2.7% | distinct |
| `/specialties/podiatry` | 15% | `/specialties/ophthalmology` | 2.7% | distinct |
| `/specialties/pulmonology` | 22% | `/specialties/podiatry` | 1.9% | distinct |
| `/specialties/primary-care` | 20% | `/specialties/internal-medicine` | 1.7% | distinct |
| `/specialties/cardiology` | 19% | `/specialties/telehealth` | 1.7% | distinct |
| `/specialties/pediatrics` | 19% | `/specialties/ophthalmology` | 1.7% | distinct |
| `/specialties/neurology` | 22% | `/specialties/pulmonology` | 1.7% | distinct |
| `/specialties/telehealth` | 26% | `/specialties/mental-health` | 1.7% | distinct |
| `/specialties/urology` | 10% | `/specialties/oncology` | 1.6% | distinct |
| `/specialties/oncology` | 26% | `/specialties/telehealth` | 1.6% | distinct |
| `/specialties/orthopedics` | 17% | `/specialties/physical-therapy` | 1.5% | distinct |
| `/specialties/dermatology` | 13% | `/specialties/physical-therapy` | 1.5% | distinct |
| `/specialties/pain-management` | 11% | `/specialties/physical-therapy` | 1.5% | distinct |
| `/specialties/gastroenterology` | 17% | `/specialties/physical-therapy` | 1.4% | distinct |
| `/specialties/otolaryngology-ent` | 22% | `/specialties/physical-therapy` | 1.4% | distinct |
| `/specialties/general-surgery` | 18% | `/specialties/physical-therapy` | 1.4% | distinct |
| `/specialties/urgent-care` | 20% | `/specialties/physical-therapy` | 1.3% | distinct |
| `/specialties/obstetrics-gynecology` | 28% | `/specialties/physical-therapy` | 1.3% | distinct |

## Keyword ownership

No two indexable pages claim the same primary keyword.

## Thin content review

- `/specialties/behavioral-health` (specialty) — 165 words, guideline minimum 170
- `/specialties/cardiology` (specialty) — 168 words, guideline minimum 170
- `/specialties/orthopedics` (specialty) — 156 words, guideline minimum 170
- `/specialties/pediatrics` (specialty) — 152 words, guideline minimum 170
- `/specialties/dermatology` (specialty) — 143 words, guideline minimum 170
- `/specialties/pain-management` (specialty) — 148 words, guideline minimum 170
- `/specialties/physical-therapy` (specialty) — 148 words, guideline minimum 170
- `/specialties/gastroenterology` (specialty) — 156 words, guideline minimum 170
- `/specialties/neurology` (specialty) — 165 words, guideline minimum 170
- `/specialties/otolaryngology-ent` (specialty) — 166 words, guideline minimum 170
- `/specialties/urology` (specialty) — 167 words, guideline minimum 170
- `/specialties/endocrinology` (specialty) — 160 words, guideline minimum 170
- `/specialties/pulmonology` (specialty) — 148 words, guideline minimum 170
- `/specialties/general-surgery` (specialty) — 160 words, guideline minimum 170
- `/specialties/telehealth` (specialty) — 164 words, guideline minimum 170
- `/specialties/mental-health` (specialty) — 168 words, guideline minimum 170
- `/guides#how-the-revenue-cycle-works` (guide) — 206 words, guideline minimum 220
- `/guides#why-claims-are-denied` (guide) — 186 words, guideline minimum 220
- `/guides#days-in-a-r-explained` (guide) — 158 words, guideline minimum 220
- `/guides#credentialing-basics` (guide) — 167 words, guideline minimum 220
- `/guides#evaluating-a-billing-partner` (guide) — 189 words, guideline minimum 220
- `/guides#eligibility-and-prior-authorization` (guide) — 146 words, guideline minimum 220
- `/blog/credentialing-timeline-guide` (article) — 314 words, guideline minimum 320
- `/blog/patient-billing-experience` (article) — 228 words, guideline minimum 320
- `/blog/ehr-transition-billing-checklist` (article) — 262 words, guideline minimum 320
- `/blog/modifier-25-common-errors` (article) — 215 words, guideline minimum 320

## Method and limits

- Similarity is lexical (shingle overlap + TF-IDF). It cannot judge whether two pages answer the same *question* if they use different wording.
- Thresholds are review triggers, not verdicts. A high score is resolved by an editor, never automatically by the tool.
- Nothing in this report deletes, redirects or canonicalises a page. Resolutions are recorded in `content-exceptions.json` with an owner and a reason.
