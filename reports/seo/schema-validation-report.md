# Structured data validation

Generated 2026-12-23
70 of 70 crawled pages carry JSON-LD.

## Policy

- Only verified facts are asserted. No aggregateRating, review, award, founding date, employee count,
  client count or price range appears anywhere in the markup.
- `sameAs` is omitted: the social links published on the site are generic platform URLs. Add only
  verified official profiles.
- FAQPage is emitted **only** on pages where those questions are visibly rendered (service pages,
  specialty pages, the FAQ hub). The site-wide layout no longer carries FAQ schema.
- BlogPosting includes `datePublished`, `dateModified`, `author`, `publisher`, `mainEntityOfPage`
  and `image`. The author is the organization, because no individual author is verified.
- `MedicalBusiness` was replaced with `ProfessionalService` (a LocalBusiness subtype) plus an
  `Organization` node, so the entity is described once and referenced by `@id`.

## Per-page schema

| Page | Types emitted | Issues |
| --- | --- | --- |
| `/` | Organization, ImageObject, PostalAddress, Country, ContactPoint, WebSite, ProfessionalService, OpeningHoursSpecification | none |
| `/about` | AboutPage, BreadcrumbList, ListItem, Organization, ImageObject, PostalAddress, Country, ContactPoint, WebSite, ProfessionalService, OpeningHoursSpecification | none |
| `/services` | CollectionPage, ItemList, ListItem, BreadcrumbList, Organization, ImageObject, PostalAddress, Country, ContactPoint, WebSite, ProfessionalService, OpeningHoursSpecification | none |
| `/specialties` | CollectionPage, ItemList, ListItem, BreadcrumbList, Organization, ImageObject, PostalAddress, Country, ContactPoint, WebSite, ProfessionalService, OpeningHoursSpecification | none |
| `/how-it-works` | Organization, ImageObject, PostalAddress, Country, ContactPoint, WebSite, ProfessionalService, OpeningHoursSpecification | none |
| `/pricing` | Organization, ImageObject, PostalAddress, Country, ContactPoint, WebSite, ProfessionalService, OpeningHoursSpecification | none |
| `/why-trupaid` | Organization, ImageObject, PostalAddress, Country, ContactPoint, WebSite, ProfessionalService, OpeningHoursSpecification | none |
| `/switching-to-trupaid` | Organization, ImageObject, PostalAddress, Country, ContactPoint, WebSite, ProfessionalService, OpeningHoursSpecification | none |
| `/case-studies` | Organization, ImageObject, PostalAddress, Country, ContactPoint, WebSite, ProfessionalService, OpeningHoursSpecification | none |
| `/integrations` | Organization, ImageObject, PostalAddress, Country, ContactPoint, WebSite, ProfessionalService, OpeningHoursSpecification | none |
| `/security` | Organization, ImageObject, PostalAddress, Country, ContactPoint, WebSite, ProfessionalService, OpeningHoursSpecification | none |
| `/locations` | Organization, ImageObject, PostalAddress, Country, ContactPoint, WebSite, ProfessionalService, OpeningHoursSpecification | none |
| `/resources` | Organization, ImageObject, PostalAddress, Country, ContactPoint, WebSite, ProfessionalService, OpeningHoursSpecification | none |
| `/guides` | Organization, ImageObject, PostalAddress, Country, ContactPoint, WebSite, ProfessionalService, OpeningHoursSpecification | none |
| `/provider-resources` | Organization, ImageObject, PostalAddress, Country, ContactPoint, WebSite, ProfessionalService, OpeningHoursSpecification | none |
| `/blog` | Organization, ImageObject, PostalAddress, Country, ContactPoint, WebSite, ProfessionalService, OpeningHoursSpecification | none |
| `/faq` | WebPage, BreadcrumbList, ListItem, FAQPage, Question, Answer, Organization, ImageObject, PostalAddress, Country, ContactPoint, WebSite, ProfessionalService, OpeningHoursSpecification | none |
| `/contact` | Organization, ImageObject, PostalAddress, Country, ContactPoint, WebSite, ProfessionalService, OpeningHoursSpecification | none |
| `/request-billing-review` | Organization, ImageObject, PostalAddress, Country, ContactPoint, WebSite, ProfessionalService, OpeningHoursSpecification | none |
| `/request-consultation` | Organization, ImageObject, PostalAddress, Country, ContactPoint, WebSite, ProfessionalService, OpeningHoursSpecification | none |
| `/roi-calculator` | Organization, ImageObject, PostalAddress, Country, ContactPoint, WebSite, ProfessionalService, OpeningHoursSpecification | none |
| `/patient-helpdesk` | Organization, ImageObject, PostalAddress, Country, ContactPoint, WebSite, ProfessionalService, OpeningHoursSpecification | none |
| `/sitemap` | Organization, ImageObject, PostalAddress, Country, ContactPoint, WebSite, ProfessionalService, OpeningHoursSpecification | none |
| `/privacy-policy` | Organization, ImageObject, PostalAddress, Country, ContactPoint, WebSite, ProfessionalService, OpeningHoursSpecification | none |
| `/terms-of-service` | Organization, ImageObject, PostalAddress, Country, ContactPoint, WebSite, ProfessionalService, OpeningHoursSpecification | none |
| `/hipaa-privacy` | Organization, ImageObject, PostalAddress, Country, ContactPoint, WebSite, ProfessionalService, OpeningHoursSpecification | none |
| `/accessibility-statement` | Organization, ImageObject, PostalAddress, Country, ContactPoint, WebSite, ProfessionalService, OpeningHoursSpecification | none |
| `/services/medical-billing-rcm` | Service, Country, BusinessAudience, BreadcrumbList, ListItem, FAQPage, Question, Answer, WebPage, Organization, ImageObject, PostalAddress, ContactPoint, WebSite, ProfessionalService, OpeningHoursSpecification | none |
| `/services/credentialing-enrollment` | Service, Country, BusinessAudience, BreadcrumbList, ListItem, FAQPage, Question, Answer, WebPage, Organization, ImageObject, PostalAddress, ContactPoint, WebSite, ProfessionalService, OpeningHoursSpecification | none |
| `/services/medical-coding` | Service, Country, BusinessAudience, BreadcrumbList, ListItem, FAQPage, Question, Answer, WebPage, Organization, ImageObject, PostalAddress, ContactPoint, WebSite, ProfessionalService, OpeningHoursSpecification | none |
| `/services/charge-payment-posting` | Service, Country, BusinessAudience, BreadcrumbList, ListItem, FAQPage, Question, Answer, WebPage, Organization, ImageObject, PostalAddress, ContactPoint, WebSite, ProfessionalService, OpeningHoursSpecification | none |
| `/services/ar-follow-up` | Service, Country, BusinessAudience, BreadcrumbList, ListItem, FAQPage, Question, Answer, WebPage, Organization, ImageObject, PostalAddress, ContactPoint, WebSite, ProfessionalService, OpeningHoursSpecification | none |
| `/services/financial-reporting` | Service, Country, BusinessAudience, BreadcrumbList, ListItem, FAQPage, Question, Answer, WebPage, Organization, ImageObject, PostalAddress, ContactPoint, WebSite, ProfessionalService, OpeningHoursSpecification | none |
| `/services/patient-helpdesk` | Service, Country, BusinessAudience, BreadcrumbList, ListItem, FAQPage, Question, Answer, WebPage, Organization, ImageObject, PostalAddress, ContactPoint, WebSite, ProfessionalService, OpeningHoursSpecification | none |
| `/services/denial-management-appeals` | Service, Country, BusinessAudience, BreadcrumbList, ListItem, FAQPage, Question, Answer, WebPage, Organization, ImageObject, PostalAddress, ContactPoint, WebSite, ProfessionalService, OpeningHoursSpecification | none |
| `/services/ar-management` | Service, Country, BusinessAudience, BreadcrumbList, ListItem, FAQPage, Question, Answer, WebPage, Organization, ImageObject, PostalAddress, ContactPoint, WebSite, ProfessionalService, OpeningHoursSpecification | none |
| `/services/eligibility-verification` | Service, Country, BusinessAudience, BreadcrumbList, ListItem, FAQPage, Question, Answer, WebPage, Organization, ImageObject, PostalAddress, ContactPoint, WebSite, ProfessionalService, OpeningHoursSpecification | none |
| `/services/prior-authorization` | Service, Country, BusinessAudience, BreadcrumbList, ListItem, FAQPage, Question, Answer, WebPage, Organization, ImageObject, PostalAddress, ContactPoint, WebSite, ProfessionalService, OpeningHoursSpecification | none |
| `/specialties/primary-care` | Service, Country, BusinessAudience, BreadcrumbList, ListItem, FAQPage, Question, Answer, WebPage, Organization, ImageObject, PostalAddress, ContactPoint, WebSite, ProfessionalService, OpeningHoursSpecification | none |
| `/specialties/behavioral-health` | Service, Country, BusinessAudience, BreadcrumbList, ListItem, FAQPage, Question, Answer, WebPage, Organization, ImageObject, PostalAddress, ContactPoint, WebSite, ProfessionalService, OpeningHoursSpecification | none |
| `/specialties/cardiology` | Service, Country, BusinessAudience, BreadcrumbList, ListItem, FAQPage, Question, Answer, WebPage, Organization, ImageObject, PostalAddress, ContactPoint, WebSite, ProfessionalService, OpeningHoursSpecification | none |
| `/specialties/orthopedics` | Service, Country, BusinessAudience, BreadcrumbList, ListItem, FAQPage, Question, Answer, WebPage, Organization, ImageObject, PostalAddress, ContactPoint, WebSite, ProfessionalService, OpeningHoursSpecification | none |
| `/specialties/pediatrics` | Service, Country, BusinessAudience, BreadcrumbList, ListItem, FAQPage, Question, Answer, WebPage, Organization, ImageObject, PostalAddress, ContactPoint, WebSite, ProfessionalService, OpeningHoursSpecification | none |
| `/specialties/dermatology` | Service, Country, BusinessAudience, BreadcrumbList, ListItem, FAQPage, Question, Answer, WebPage, Organization, ImageObject, PostalAddress, ContactPoint, WebSite, ProfessionalService, OpeningHoursSpecification | none |
| `/specialties/pain-management` | Service, Country, BusinessAudience, BreadcrumbList, ListItem, FAQPage, Question, Answer, WebPage, Organization, ImageObject, PostalAddress, ContactPoint, WebSite, ProfessionalService, OpeningHoursSpecification | none |
| `/specialties/physical-therapy` | Service, Country, BusinessAudience, BreadcrumbList, ListItem, FAQPage, Question, Answer, WebPage, Organization, ImageObject, PostalAddress, ContactPoint, WebSite, ProfessionalService, OpeningHoursSpecification | none |
| `/specialties/urgent-care` | Service, Country, BusinessAudience, BreadcrumbList, ListItem, FAQPage, Question, Answer, WebPage, Organization, ImageObject, PostalAddress, ContactPoint, WebSite, ProfessionalService, OpeningHoursSpecification | none |
| `/specialties/gastroenterology` | Service, Country, BusinessAudience, BreadcrumbList, ListItem, FAQPage, Question, Answer, WebPage, Organization, ImageObject, PostalAddress, ContactPoint, WebSite, ProfessionalService, OpeningHoursSpecification | none |
| `/specialties/neurology` | Service, Country, BusinessAudience, BreadcrumbList, ListItem, FAQPage, Question, Answer, WebPage, Organization, ImageObject, PostalAddress, ContactPoint, WebSite, ProfessionalService, OpeningHoursSpecification | none |
| `/specialties/obstetrics-gynecology` | Service, Country, BusinessAudience, BreadcrumbList, ListItem, FAQPage, Question, Answer, WebPage, Organization, ImageObject, PostalAddress, ContactPoint, WebSite, ProfessionalService, OpeningHoursSpecification | none |
| `/specialties/ophthalmology` | Service, Country, BusinessAudience, BreadcrumbList, ListItem, FAQPage, Question, Answer, WebPage, Organization, ImageObject, PostalAddress, ContactPoint, WebSite, ProfessionalService, OpeningHoursSpecification | none |
| `/specialties/otolaryngology-ent` | Service, Country, BusinessAudience, BreadcrumbList, ListItem, FAQPage, Question, Answer, WebPage, Organization, ImageObject, PostalAddress, ContactPoint, WebSite, ProfessionalService, OpeningHoursSpecification | none |
| `/specialties/urology` | Service, Country, BusinessAudience, BreadcrumbList, ListItem, FAQPage, Question, Answer, WebPage, Organization, ImageObject, PostalAddress, ContactPoint, WebSite, ProfessionalService, OpeningHoursSpecification | none |
| `/specialties/endocrinology` | Service, Country, BusinessAudience, BreadcrumbList, ListItem, FAQPage, Question, Answer, WebPage, Organization, ImageObject, PostalAddress, ContactPoint, WebSite, ProfessionalService, OpeningHoursSpecification | none |
| `/specialties/oncology` | Service, Country, BusinessAudience, BreadcrumbList, ListItem, FAQPage, Question, Answer, WebPage, Organization, ImageObject, PostalAddress, ContactPoint, WebSite, ProfessionalService, OpeningHoursSpecification | none |
| `/specialties/pulmonology` | Service, Country, BusinessAudience, BreadcrumbList, ListItem, FAQPage, Question, Answer, WebPage, Organization, ImageObject, PostalAddress, ContactPoint, WebSite, ProfessionalService, OpeningHoursSpecification | none |
| `/specialties/general-surgery` | Service, Country, BusinessAudience, BreadcrumbList, ListItem, FAQPage, Question, Answer, WebPage, Organization, ImageObject, PostalAddress, ContactPoint, WebSite, ProfessionalService, OpeningHoursSpecification | none |
| `/specialties/telehealth` | Service, Country, BusinessAudience, BreadcrumbList, ListItem, FAQPage, Question, Answer, WebPage, Organization, ImageObject, PostalAddress, ContactPoint, WebSite, ProfessionalService, OpeningHoursSpecification | none |
| `/specialties/podiatry` | Service, Country, BusinessAudience, BreadcrumbList, ListItem, FAQPage, Question, Answer, WebPage, Organization, ImageObject, PostalAddress, ContactPoint, WebSite, ProfessionalService, OpeningHoursSpecification | none |
| `/specialties/internal-medicine` | Service, Country, BusinessAudience, BreadcrumbList, ListItem, FAQPage, Question, Answer, WebPage, Organization, ImageObject, PostalAddress, ContactPoint, WebSite, ProfessionalService, OpeningHoursSpecification | none |
| `/specialties/occupational-therapy` | Service, Country, BusinessAudience, BreadcrumbList, ListItem, FAQPage, Question, Answer, WebPage, Organization, ImageObject, PostalAddress, ContactPoint, WebSite, ProfessionalService, OpeningHoursSpecification | none |
| `/specialties/mental-health` | Service, Country, BusinessAudience, BreadcrumbList, ListItem, FAQPage, Question, Answer, WebPage, Organization, ImageObject, PostalAddress, ContactPoint, WebSite, ProfessionalService, OpeningHoursSpecification | none |
| `/blog/reduce-claim-denials-2026-playbook` | BlogPosting, Organization, WebPage, BreadcrumbList, ListItem, ImageObject, PostalAddress, Country, ContactPoint, WebSite, ProfessionalService, OpeningHoursSpecification | Organization missing logo; WebPage missing url; WebPage missing name |
| `/blog/days-in-ar-benchmarks` | BlogPosting, Organization, WebPage, BreadcrumbList, ListItem, ImageObject, PostalAddress, Country, ContactPoint, WebSite, ProfessionalService, OpeningHoursSpecification | Organization missing logo; WebPage missing url; WebPage missing name |
| `/blog/credentialing-timeline-guide` | BlogPosting, Organization, WebPage, BreadcrumbList, ListItem, ImageObject, PostalAddress, Country, ContactPoint, WebSite, ProfessionalService, OpeningHoursSpecification | Organization missing logo; WebPage missing url; WebPage missing name |
| `/blog/patient-billing-experience` | BlogPosting, Organization, WebPage, BreadcrumbList, ListItem, ImageObject, PostalAddress, Country, ContactPoint, WebSite, ProfessionalService, OpeningHoursSpecification | Organization missing logo; WebPage missing url; WebPage missing name |
| `/blog/ehr-transition-billing-checklist` | BlogPosting, Organization, WebPage, BreadcrumbList, ListItem, ImageObject, PostalAddress, Country, ContactPoint, WebSite, ProfessionalService, OpeningHoursSpecification | Organization missing logo; WebPage missing url; WebPage missing name |
| `/blog/modifier-25-common-errors` | BlogPosting, Organization, WebPage, BreadcrumbList, ListItem, ImageObject, PostalAddress, Country, ContactPoint, WebSite, ProfessionalService, OpeningHoursSpecification | Organization missing logo; WebPage missing url; WebPage missing name |
| `/thank-you` | Organization, ImageObject, PostalAddress, Country, ContactPoint, WebSite, ProfessionalService, OpeningHoursSpecification | none |
| `/admin` | Organization, ImageObject, PostalAddress, Country, ContactPoint, WebSite, ProfessionalService, OpeningHoursSpecification | none |

## Validation performed

1. Every JSON-LD block is parsed during the crawl; a parse error is a critical finding.
2. Required properties are checked per type (see table above).
3. Policy assertions (no ratings/reviews, non-empty FAQ) are checked programmatically.

**Not performed:** the external Schema.org Validator and Google Rich Results Test were not called
from this environment (no network access to those tools during the build). Run both against the
five page types after deployment — the markup is generated from the same builders listed above.
