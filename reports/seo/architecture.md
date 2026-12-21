# SEO information architecture

Final structure (69 routes, 68 indexable):

```
/                                     Home — primary: medical billing company
├── /services                         Hub — medical billing services
│   ├── /services/medical-billing-rcm            medical billing and revenue cycle management
│   ├── /services/medical-coding                 medical coding services
│   ├── /services/denial-management-appeals      medical billing denial management
│   ├── /services/ar-management                  accounts receivable management medical billing
│   ├── /services/charge-payment-posting         medical payment posting services
│   ├── /services/credentialing-enrollment       provider credentialing services
│   ├── /services/eligibility-verification       insurance eligibility verification services
│   ├── /services/prior-authorization            prior authorization services
│   ├── /services/financial-reporting            medical billing financial reporting
│   └── /services/patient-helpdesk               patient billing support services
├── /specialties                      Hub — specialty medical billing (24 programmes)
├── /how-it-works · /pricing · /why-trupaid · /switching-to-trupaid
├── /case-studies · /integrations · /security · /locations · /contact
├── /request-billing-review · /request-consultation · /thank-you (noindex)
├── /resources · /guides · /provider-resources · /faq · /blog · /blog/[slug] · /roi-calculator
├── /patient-helpdesk                 Patient help centre (separate journey)
├── /sitemap                          HTML index
└── /privacy-policy · /terms-of-service · /hipaa-privacy · /accessibility-statement
```

## URL decisions and the reasoning

| Brief's suggested URL | Decision | Reasoning |
| --- | --- | --- |
| `/services/revenue-cycle-management` | Mapped to `/services/medical-billing-rcm` | Full RCM **is** the billing engagement here; a second page would compete for the same intent. `medical billing and revenue cycle management` is that page's primary keyword. |
| `/services/claims-submission` | Not created | Claim submission is a stage inside `medical-billing-rcm` and `charge-payment-posting`. A standalone page would be thin and cannibalise both. |
| `/resources/medical-billing-glossary` | Glossary lives at `/provider-resources` | The glossary already exists there alongside the onboarding checklist. Splitting it would create two pages competing for "medical billing glossary". |
| `/resources/billing-faq` | `/faq` | One FAQ hub with stage grouping and single-owner questions; a second FAQ page would duplicate answers. |
| `/specialties/mental-health-billing` | `/specialties/mental-health` | Cleaner, shorter path; 24 `-medical-billing` alias URLs 308 to the real slug, so the naming convention still resolves. |
| `/about/` (trailing slash) | `/about` | Consistent no-trailing-slash canonicals; legacy WordPress trailing-slash URLs redirect in one hop. |

## Page-creation rule applied

A new page is created only when it has (a) a distinct search intent, (b) a distinct primary keyword not
already owned, (c) original content TruPaid can stand behind. That rule is why four suggested URLs were
mapped rather than duplicated, and why no city, state or "best billing company" pages exist.

## Templates

- **Service:** overview → capabilities → benefits → process → FAQs → related specialties → CTA.
- **Specialty:** specialty-specific challenges → approach → related services → specialty FAQs → peers.
- Both carry a primary keyword, breadcrumb schema, Service schema, visible+marked-up FAQ and a single CTA.
