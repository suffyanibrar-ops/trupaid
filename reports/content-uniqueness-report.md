# Content uniqueness report

Generated 2026-12-21T17:52:42.530Z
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
| Thin pages | 0 | Report only |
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
| `/specialties/physical-therapy` | 2% | `/specialties/occupational-therapy` | 9.7% | distinct |
| `/specialties/occupational-therapy` | 3% | `/specialties/physical-therapy` | 9.7% | distinct |
| `/specialties/endocrinology` | 13% | `/specialties/internal-medicine` | 6.1% | distinct |
| `/specialties/internal-medicine` | 11% | `/specialties/endocrinology` | 6.1% | distinct |
| `/specialties/behavioral-health` | 8% | `/specialties/mental-health` | 3.5% | distinct |
| `/specialties/mental-health` | 10% | `/specialties/behavioral-health` | 3.5% | distinct |
| `/specialties/ophthalmology` | 14% | `/specialties/podiatry` | 1.9% | distinct |
| `/specialties/podiatry` | 13% | `/specialties/ophthalmology` | 1.9% | distinct |
| `/specialties/primary-care` | 17% | `/specialties/pediatrics` | 1.5% | distinct |
| `/specialties/pediatrics` | 15% | `/specialties/primary-care` | 1.5% | distinct |
| `/specialties/pain-management` | 5% | `/specialties/oncology` | 1.4% | distinct |
| `/specialties/gastroenterology` | 12% | `/specialties/mental-health` | 1.4% | distinct |
| `/specialties/neurology` | 17% | `/specialties/pulmonology` | 1.4% | distinct |
| `/specialties/oncology` | 20% | `/specialties/pain-management` | 1.4% | distinct |
| `/specialties/pulmonology` | 16% | `/specialties/neurology` | 1.4% | distinct |
| `/specialties/cardiology` | 13% | `/specialties/oncology` | 1.3% | distinct |
| `/specialties/general-surgery` | 12% | `/specialties/primary-care` | 1.3% | distinct |
| `/specialties/dermatology` | 11% | `/specialties/internal-medicine` | 1.2% | distinct |
| `/specialties/telehealth` | 18% | `/specialties/mental-health` | 1.2% | distinct |
| `/specialties/urgent-care` | 16% | `/specialties/pediatrics` | 1.1% | distinct |
| `/specialties/otolaryngology-ent` | 17% | `/specialties/behavioral-health` | 1.1% | distinct |
| `/specialties/urology` | 7% | `/specialties/oncology` | 1.1% | distinct |
| `/specialties/orthopedics` | 14% | `/specialties/physical-therapy` | 1.0% | distinct |
| `/specialties/obstetrics-gynecology` | 22% | `/specialties/physical-therapy` | 0.9% | distinct |

## Keyword ownership

No two indexable pages claim the same primary keyword.

## Thin content review

No page fell below its type-specific word guideline. Word count is only ever a prompt for review, never a quality verdict.

## Method and limits

- Similarity is lexical (shingle overlap + TF-IDF). It cannot judge whether two pages answer the same *question* if they use different wording.
- Thresholds are review triggers, not verdicts. A high score is resolved by an editor, never automatically by the tool.
- Nothing in this report deletes, redirects or canonicalises a page. Resolutions are recorded in `content-exceptions.json` with an owner and a reason.
