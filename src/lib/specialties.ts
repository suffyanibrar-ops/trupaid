export type SpecialtyFaq = { q: string; a: string };

export type Specialty = {
  slug: string;
  name: string;
  icon: string;
  tagline: string;
  description: string;
  challenges: string[];
  approach: string[];
  volume: string;
  image: string;
  billingWorkflow?: string;
  /** Related service slugs, used for internal linking. */
  services: string[];
  faqs: SpecialtyFaq[];
};

export const specialtyGroups: Specialty[] = [
  {
    slug: "primary-care",
    name: "Primary Care & Family Medicine",
    icon: "Stethoscope",
    tagline: "High-volume, low-dollar claims need flawless throughput.",
    description:
      "Preventive visits, chronic care management and same-day encounters produce an enormous volume of low-value claims. Clean capture and fast submission matter more than anything else.",
    challenges: [
      "Preventive versus problem-oriented E/M split billing errors",
      "Annual wellness visit and chronic care management documentation gaps",
      "High patient responsibility and rising deductibles",
    ],
    approach: [
      "Same-day charge entry with E/M level validation",
      "Wellness and preventive modifier plus diagnosis pairing checks",
      "Patient statements, payment plans and helpdesk support",
    ],
    volume: "1,200–6,000 claims/month",
    image: "/images/trupaid-clinic.jpg",
    billingWorkflow: "Reconcile the appointment schedule with completed visits, eligibility responses, signed notes and charges so missed encounters surface before claim submission. Document whether preventive and problem-oriented work were both provided and supported, then check the payer’s current edits and diagnosis linkage rather than presuming separate payment. Track referrals, authorization requirements and patient-responsibility estimates by plan. Use denial reasons to identify registration, documentation or coding workflow gaps and assign a follow-up owner.",
    services: ["medical-billing-rcm", "medical-coding", "patient-helpdesk"],
    faqs: [
      {
        q: "Can you bill Medicare annual wellness visits alongside a problem-oriented E/M?",
        a: "Yes. We validate that the wellness service and the separate problem-oriented visit are documented as distinct services, apply the correct modifiers and diagnosis linkage, and confirm the payer allows both on the same date.",
      },
      {
        q: "How do you handle the volume without letting charge lag creep up?",
        a: "Charges are worked from a daily queue with same-day entry targets. If charge lag passes three days for any provider, the billing lead reviews the schedule-to-claim workflow with your office manager that week.",
      },
    ],
  },
  {
    slug: "behavioral-health",
    name: "Behavioral Health",
    icon: "Brain",
    tagline: "Authorization-driven revenue, handled with care.",
    description:
      "Therapy and psychiatry revenue depends on authorizations, session limits and correct time-based coding. One missed auth can erase weeks of work.",
    challenges: [
      "Authorization tracking and session-limit expirations",
      "Time-based coding and documentation requirements",
      "Coinsurance, copays and high patient balances",
    ],
    approach: [
      "Authorization and benefit tracking before services",
      "Credentialing for LCSW, LPC, LMFT and psychiatric providers",
      "Sensitive, patient-friendly billing communication",
    ],
    volume: "300–3,000 claims/month",
    image: "/images/trupaid-behavioral-health.jpg",
    billingWorkflow: "Track the rendering clinician, service date, session duration and signed note before claim release. Check the member’s behavioral-health benefit, authorization units, remaining visits and expiry under the individual plan; requirements differ between commercial, Medicaid and managed-care products. Reconcile time-based services to documented time and the payer’s current code and modifier policy. When a claim denies, compare authorization status, provider eligibility and documentation to the remit before correcting or appealing.",
    services: ["credentialing-enrollment", "medical-coding", "patient-helpdesk"],
    faqs: [
      {
        q: "Do you manage authorizations for us, or just bill afterwards?",
        a: "We can do either. Most groups ask us to maintain an authorization log with units remaining and expiry dates, then confirm the auth is on file before the claim is submitted.",
      },
      {
        q: "How do you keep patient communication appropriate for behavioral health?",
        a: "Statements and calls use neutral language, never reference diagnosis, and follow your practice's privacy preferences. Our helpdesk is trained on the sensitivity of mental health billing.",
      },
    ],
  },
  {
    slug: "cardiology",
    name: "Cardiology",
    icon: "HeartPulse",
    tagline: "Complex codes, high-value claims, zero room for rework.",
    description:
      "Diagnostic testing, interventional procedures and device monitoring require precise coding and strong medical-necessity documentation.",
    challenges: [
      "Complex procedure coding and bundling edits",
      "Medical necessity denials for imaging and monitoring",
      "High-value claims that are costly to rework",
    ],
    approach: [
      "Specialty-certified procedural coding",
      "Pre-submission medical-necessity checks",
      "Priority handling for high-dollar claims",
    ],
    volume: "600–4,000 claims/month",
    image: "/images/trupaid-cardiology.jpg",
    billingWorkflow: "Separate diagnostic, professional and facility work according to the actual service arrangement and payer contract; do not assume a test component is separately payable. Keep the order, interpretation, relevant findings and medical-necessity documentation linked to the claim. Check referral and prior-authorization status for advanced imaging or procedures before service, then review bundling edits and denial reason codes against the payer’s current policy.",
    services: ["medical-coding", "ar-follow-up", "financial-reporting"],
    faqs: [
      {
        q: "How do you keep echocardiograms and stress tests from being denied for medical necessity?",
        a: "We check the diagnosis against the payer's coverage policy before submission and flag charts where the documented indication does not meet the carrier's criteria, so your clinicians can clarify before the claim goes out.",
      },
      {
        q: "Are high-dollar claims worked differently?",
        a: "Yes. Claims above your defined threshold are reviewed by a senior specialist and followed on a shorter cadence — typically first follow-up at day 10 rather than day 14.",
      },
    ],
  },
  {
    slug: "orthopedics",
    name: "Orthopedics & Sports Medicine",
    icon: "Bone",
    tagline: "Surgical packages and injectables add up fast.",
    description:
      "Global surgical periods, implants, DME and injections create modifier complexity that directly affects reimbursement.",
    challenges: [
      "Global surgical period and modifier 24, 25 and 57 rules",
      "Implant and DME billing requirements",
      "Workers' compensation and auto liability claims",
    ],
    approach: [
      "Surgical coding and modifier review",
      "Workers' compensation and liability payer workflows",
      "A/R follow-up on high-dollar aging claims",
    ],
    volume: "500–3,500 claims/month",
    image: "/images/trupaid-orthopedics.jpg",
    billingWorkflow: "Capture the injured or treated site, laterality, encounter context and supporting assessment consistently across the note and claim. For procedures, verify the operative record, assistant involvement when applicable, and payer-specific global-period and modifier edits before billing related follow-up services. Track authorization for imaging, injections and therapy referrals when required by the plan; investigate denials against the actual record and contract.",
    services: ["medical-coding", "ar-follow-up", "charge-payment-posting"],
    faqs: [
      {
        q: "Who reviews the operative note before a surgical claim is released?",
        a: "A certified coder reads the note, confirms the codes match the documented procedure and approach, verifies implant and assistant surgeon lines, and checks global-period rules before release.",
      },
      {
        q: "Do you handle workers' compensation and personal injury claims?",
        a: "Yes. Those claims follow separate workflows with state-specific forms, fee schedules and reporting requirements, which we set up during onboarding.",
      },
    ],
  },
  {
    slug: "pediatrics",
    name: "Pediatrics",
    icon: "Baby",
    tagline: "Vaccines, well-child visits and Medicaid rules.",
    description:
      "Pediatric revenue is driven by immunization administration, well-child visits and a high Medicaid mix with state-specific rules.",
    challenges: [
      "Vaccine product and administration coding",
      "Medicaid state variation and timely filing",
      "Guardian billing and patient responsibility communication",
    ],
    approach: [
      "Immunization code and payer rule validation",
      "Medicaid-specific submission and follow-up",
      "Guardian-friendly patient statements",
    ],
    volume: "800–5,000 claims/month",
    image: "/images/trupaid-pediatrics.jpg",
    billingWorkflow: "Confirm the child’s active coverage and the responsible subscriber for the date of service, then document the rendering clinician, service and any referral or authorization requirements. Keep preventive and problem-oriented work clearly supported by the record when both are provided; follow the payer’s current edits and documentation rules rather than assuming separate payment. Review denials for eligibility, provider enrollment, diagnosis linkage and missing records.",
    services: ["medical-billing-rcm", "medical-coding", "patient-helpdesk"],
    faqs: [
      {
        q: "How do you handle vaccine product and administration codes?",
        a: "We keep your vaccine inventory mapped to product codes and validate administration codes, units and payer-specific immunization rules for each state Medicaid program and commercial carrier.",
      },
      {
        q: "Statements go to parents and guardians — does that change anything?",
        a: "Guardian-directed statements include clear plan language and a path to ask questions, which reduces calls to your front desk and improves collection on family balances.",
      },
    ],
  },
  {
    slug: "dermatology",
    name: "Dermatology",
    icon: "Sparkles",
    tagline: "Medical versus cosmetic — get the split right.",
    description:
      "Pathology, minor procedures and mixed medical/cosmetic visits require clean separation of covered and non-covered services.",
    challenges: [
      "Medical necessity for destruction and lesion codes",
      "Pathology and procedure bundling",
      "Cosmetic versus medical documentation",
    ],
    approach: [
      "Procedure and pathology coding support",
      "Advance beneficiary notice workflows",
      "Patient estimates for non-covered services",
    ],
    volume: "700–4,000 claims/month",
    image: "/images/trupaid-dermatology.jpg",
    billingWorkflow: "Link each billed service to the documented assessment, treatment performed, anatomical site and medical rationale. Distinguish the services actually documented from cosmetic or elective work and confirm coverage under the patient’s specific plan before submission. For pathology or procedures, reconcile the order, specimen or procedure record, and result where relevant; review bundling, authorization and medical-necessity edits before appealing a denial.",
    services: ["medical-coding", "charge-payment-posting", "patient-helpdesk"],
    faqs: [
      {
        q: "How do you separate medical and cosmetic charges on the same visit?",
        a: "We split the claim so covered services bill to insurance and non-covered services go to the patient with an estimate and a clear consent trail, which keeps both sides defensible.",
      },
      {
        q: "Do you track pathology results linked to the procedure?",
        a: "Yes. Pathology charges are matched to the originating procedure and reviewed against bundling edits before submission.",
      },
    ],
  },
  {
    slug: "pain-management",
    name: "Pain Management",
    icon: "Syringe",
    tagline: "Frequency limits and bundling edits, under control.",
    description:
      "Interventional procedures and medication management come with strict payer frequency policies and bundling rules.",
    challenges: [
      "Procedure frequency and prior authorization rules",
      "Bundling of injection and imaging services",
      "High denial rates on multi-procedure claims",
    ],
    approach: [
      "Prior authorization and medical necessity tracking",
      "Modifier and bundling specialist review",
      "Aggressive denial appeal management",
    ],
    volume: "500–3,000 claims/month",
    image: "/images/trupaid-clinic.jpg",
    billingWorkflow: "Before a planned procedure, check the specific payer’s authorization, site-of-service and provider requirements and record any reference number and approved units. The signed note should support the indication, treated site, service performed and follow-up plan. Match the claim to the record and applicable payer edits; investigate denials for authorization mismatch, medical necessity, provider status or missing documentation before resubmission.",
    services: ["medical-coding", "ar-follow-up", "credentialing-enrollment"],
    faqs: [
      {
        q: "How do you prevent denials for services exceeding frequency limits?",
        a: "We maintain a per-patient procedure history so the team can see prior injections and imaging dates before scheduling, and we flag claims that exceed a payer's frequency policy before submission.",
      },
      {
        q: "Are multi-procedure claims reviewed differently?",
        a: "Yes. Claims with several procedures on the same date get a bundling review so the correct modifiers and documentation support each line.",
      },
    ],
  },
  {
    slug: "physical-therapy",
    name: "Physical & Occupational Therapy",
    icon: "Dumbbell",
    tagline: "Visit limits, plans of care and KX modifiers.",
    description:
      "Therapy billing depends on visit limits, recertification timing and accurate timed-unit coding, with growing patient responsibility.",
    challenges: [
      "Plan of care certification and recertification deadlines",
      "Timed unit coding and the 8-minute rule",
      "Visit limits and KX modifier requirements",
    ],
    approach: [
      "Plan of care tracking and documentation review",
      "Timed code and unit validation",
      "Patient balance support and payment plans",
    ],
    volume: "600–4,000 claims/month",
    image: "/images/trupaid-therapy.jpg",
    billingWorkflow: "Maintain an authorization ledger by patient, plan, service date and visits or units used; verify remaining visits before scheduling when the plan requires it. Keep the referral or plan of care, evaluation, progress notes and signed treatment documentation together. Reconcile timed services and units to the actual record and payer policy, then track authorization limits, recertification dates and denial follow-up.",
    services: ["medical-billing-rcm", "medical-coding", "patient-helpdesk"],
    faqs: [
      {
        q: "Do you track plan-of-care recertification dates?",
        a: "We keep a recertification calendar by patient and flag charts approaching the certification expiry so your therapists can obtain signatures before claims are affected.",
      },
      {
        q: "How are timed units checked?",
        a: "Coders validate total treatment minutes against billed units, apply the 8-minute rule, and confirm the documentation supports each timed code.",
      },
    ],
  },
  {
    slug: "urgent-care",
    name: "Urgent Care",
    icon: "Zap",
    tagline: "Walk-in volume plus occupational health, billed cleanly.",
    description:
      "High daily volume, self-pay patients and occupational health accounts create a mix that punishes slow charge capture and weak eligibility checks.",
    challenges: [
      "Same-day eligibility and self-pay collection at the front desk",
      "Occupational health and employer billing requirements",
      "High no-show and walk-in claim volume with thin margins",
    ],
    approach: [
      "Real-time eligibility at registration with clear patient estimates",
      "Employer and workers' compensation account setup with separate reporting",
      "Daily charge entry so walk-in visits never age in a batch",
    ],
    volume: "1,500–8,000 claims/month",
    image: "/images/trupaid-helpdesk.jpg",
    billingWorkflow: "Capture the actual encounter date, rendering clinician, location, presenting problem and services performed in a signed record that supports the submitted claim. Verify active coverage and the plan’s referral, authorization and place-of-service rules; do not assume an urgent-care visit has identical requirements across products. Review claim edits for provider enrollment, diagnosis linkage and duplicate services, then use the remit to route corrections or appeals to the right owner.",
    services: ["medical-billing-rcm", "charge-payment-posting", "patient-helpdesk"],
    faqs: [
      {
        q: "Can you bill occupational health visits to employers as well as insurers?",
        a: "Yes. Employer and workers' compensation accounts are set up with their own fee schedules, claim forms and reporting, so you can see occupational revenue separately from insurance revenue.",
      },
      {
        q: "How do you handle self-pay patients who are seen before coverage is confirmed?",
        a: "We work the account the same day: confirm coverage, rebill insurance when a policy is found, and issue a clear patient statement for any remaining balance.",
      },
    ],
  },
  {
    slug: "gastroenterology",
    name: "Gastroenterology",
    icon: "Microscope",
    tagline: "Screening versus diagnostic — the difference is revenue.",
    description:
      "Colonoscopy screening, diagnostic procedures, pathology and infusion services hinge on screening-history capture and anesthesia coordination.",
    challenges: [
      "Screening versus diagnostic colonoscopy classification",
      "Anesthesia and facility coordination on procedure dates",
      "Infusion drug and administration billing with prior authorizations",
    ],
    approach: [
      "Screening history and modifier review before the procedure is billed",
      "Anesthesia and facility claim reconciliation",
      "Infusion prior authorization tracking with J-code validation",
    ],
    volume: "700–4,000 claims/month",
    image: "/images/trupaid-clinic.jpg",
    billingWorkflow: "For diagnostic and procedural services, retain the referral or order, pre-service authorization when required, procedure note and relevant findings. Reconcile professional, facility and pathology work to the services actually performed and the payer contract; do not assume components are separately payable. Review edits for medical necessity, documentation, bundling and authorization, and use the remit details to guide any correction or appeal.",
    services: ["medical-coding", "ar-follow-up", "credentialing-enrollment"],
    faqs: [
      {
        q: "How do you determine whether a colonoscopy is screening or diagnostic?",
        a: "We review the documented history, findings and payer-specific rules, then apply the correct modifier and diagnosis linkage. When documentation is ambiguous we query the clinician instead of guessing.",
      },
      {
        q: "Do you handle the anesthesia claim separately?",
        a: "Yes. Anesthesia and facility lines are reconciled against the procedure record to catch mismatched dates, codes and units before they become denials.",
      },
    ],
  },
  {
    slug: "neurology",
    name: "Neurology",
    icon: "Activity",
    tagline: "Testing, injections and long visits, coded precisely.",
    description:
      "EEG, EMG, nerve conduction studies and Botox for chronic conditions involve high-cost services, bundled codes and strict prior authorization rules.",
    challenges: [
      "Bundling of nerve conduction and EMG studies",
      "Botulinum toxin authorization, units and J-code billing",
      "Extended and complex E/M documentation",
    ],
    approach: [
      "Bundling and modifier review on electrodiagnostic studies",
      "Authorization and unit tracking for toxin therapy",
      "Chart review support for complex and prolonged visits",
    ],
    volume: "500–3,000 claims/month",
    image: "/images/trupaid-technology.jpg",
    billingWorkflow: "For diagnostic testing, align the order, technical record, interpretation and rendering provider with the claim and the location where service occurred. Confirm plan-specific referral or authorization rules before scheduled studies and retain the supporting clinical documentation. Review denials for medical necessity, missing interpretation, provider enrollment or site-of-service mismatch, and correct only after comparing the remit with the source record.",
    services: ["medical-coding", "ar-follow-up", "financial-reporting"],
    faqs: [
      {
        q: "Are nerve conduction studies commonly bundled or denied?",
        a: "They are. We review which studies and units the documentation supports, verify the payer's bundle edits, and make sure the claim matches the ordered study rather than a template.",
      },
      {
        q: "How are botulinum toxin units billed?",
        a: "Units are matched to the documented dose, the authorization on file and the payer's J-code rules. Wasted-product units are only billed when the documentation supports them.",
      },
    ],
  },
  {
    slug: "obstetrics-gynecology",
    name: "Obstetrics & Gynecology",
    icon: "PersonStanding",
    tagline: "Global maternity packages and surgical volume, under control.",
    description:
      "OB billing runs on a global maternity package with different rules for antepartum, delivery and postpartum care, plus a busy gynecologic surgical schedule.",
    challenges: [
      "Global maternity package billing and delivery-only visits",
      "Multiple gestation, cesarean and complicated delivery coding",
      "Ultrasound, lab and surgical volume on the same encounter",
    ],
    approach: [
      "Global package tracking from first antepartum visit to postpartum close",
      "Correct handling of visits outside the global period",
      "Ultrasound, lab and procedure review before submission",
    ],
    volume: "700–4,000 claims/month",
    image: "/images/trupaid-clinic.jpg",
    billingWorkflow: "At scheduling and claim review, document the service date, clinician, location, encounter type and the specific work performed. For pregnancy-related care, confirm how the payer contract treats related visits and procedures before billing them separately; do not assume every plan follows the same package rules. Keep referrals, authorization responses and supporting notes linked to the claim, and reconcile denials for eligibility, global-period edits, provider enrollment or missing documentation.",
    services: ["medical-coding", "charge-payment-posting", "credentialing-enrollment"],
    faqs: [
      {
        q: "How do you avoid billing routine visits that are part of the global package?",
        a: "We track each pregnancy as a global package, so routine antepartum care is bundled correctly and only services outside the package — such as problem-focused visits or extra ultrasounds — are billed separately.",
      },
      {
        q: "Can you handle both OB and GYN in one workflow?",
        a: "Yes. Maternity packages and gynecologic surgical claims run in the same system with different coding rules, so one team manages the whole schedule.",
      },
    ],
  },
  {
    slug: "ophthalmology",
    name: "Ophthalmology & Optometry",
    icon: "Eye",
    tagline: "Refraction, tests and surgical packages handled correctly.",
    description:
      "Ophthalmic exams combine covered diagnostic tests with non-covered refractions, while cataract and retina procedures carry their own bundling and global rules.",
    challenges: [
      "Refraction and screening tests that are statutorily non-covered",
      "Bilateral procedures, modifiers and global surgical periods",
      "Macular degeneration and retina injections with prior authorization",
    ],
    approach: [
      "Clean separation of covered exams and non-covered services with patient notice",
      "Bilateral and multiple-procedure modifier review",
      "Authorization tracking for intravitreal injections",
    ],
    volume: "800–5,000 claims/month",
    image: "/images/trupaid-technology.jpg",
    billingWorkflow: "Keep laterality, diagnosis, testing performed, interpretation and rendering-provider details consistent between the clinical record and claim. Verify whether the visit is supported as a routine or medical service under the patient’s actual benefit and contract; do not infer coverage from the appointment label alone. Check referral and authorization requirements for scheduled diagnostics, then review denials for medical necessity, site, modifier or documentation mismatches.",
    services: ["medical-coding", "patient-helpdesk", "ar-follow-up"],
    faqs: [
      {
        q: "How do you handle refractions that insurers do not cover?",
        a: "They are billed to the patient with a clear explanation and advance notice, separate from the medical claim, so the insurance claim stays clean and the patient knows what to expect.",
      },
      {
        q: "How are bilateral cataract claims reviewed?",
        a: "We confirm laterality, the second-eye modifier and global-period timing, and check that the operative note supports every procedure code on the claim.",
      },
    ],
  },
  {
    slug: "otolaryngology-ent",
    name: "Otolaryngology (ENT)",
    icon: "Ear",
    tagline: "Procedures, allergy and hearing testing in one claim stream.",
    description:
      "ENT mixes office procedures, allergy testing and immunotherapy, hearing evaluations and surgical cases, each with its own frequency and bundling rules.",
    challenges: [
      "Allergy testing and immunotherapy build-up billing",
      "Hearing and vestibular testing with payer-specific limits",
      "Endoscopy, sinus surgery and global period rules",
    ],
    approach: [
      "Allergy and immunotherapy dosing schedules mapped to payer rules",
      "Audiologic testing codes and limits validated before submission",
      "Surgical coding with bundling and global review",
    ],
    volume: "600–4,000 claims/month",
    image: "/images/trupaid-clinic.jpg",
    billingWorkflow: "Document the treated site, laterality, indication and service performed, and make sure any procedure record supports the claim. Verify referral or authorization requirements for scheduled diagnostics and procedures under the individual payer. Review claim edits for bundling, modifier use and place-of-service consistency; when a denial arrives, match the remit reason to the submitted documentation before correcting or appealing.",
    services: ["medical-coding", "medical-billing-rcm", "patient-helpdesk"],
    faqs: [
      {
        q: "Can you manage allergy immunotherapy billing across a long treatment course?",
        a: "Yes. We build the dosing schedule into the workflow, so build-up and maintenance visits — including vial and serum charges — are billed with the right codes and dates.",
      },
      {
        q: "Do you track hearing testing frequency limits?",
        a: "We track testing dates per patient and flag claims that may exceed the payer's allowed frequency before submission.",
      },
    ],
  },
  {
    slug: "urology",
    name: "Urology",
    icon: "Droplets",
    tagline: "Clinic volume, surgery and in-office ancillaries together.",
    description:
      "Urology combines high-volume office visits with surgical procedures, in-office procedures and drug administration, all under strict global and bundling rules.",
    challenges: [
      "In-office procedures billed alongside an office visit",
      "Catheter, implant and drug administration coding",
      "Surgical global periods across multiple procedures",
    ],
    approach: [
      "Modifier and separate-service review on same-day procedures",
      "Drug and device coding with authorization checks",
      "Surgical claim review with global period tracking",
    ],
    volume: "700–4,000 claims/month",
    image: "/images/trupaid-clinic.jpg",
    billingWorkflow: "Keep the order, assessment, procedure documentation, anatomical site and laterality aligned across the record and claim. Confirm the plan’s referral or authorization requirements before scheduled diagnostics or procedures and document the response. Check payer-specific bundling and global-period edits where relevant, then route denials for review of medical necessity, provider status, authorization and missing documentation.",
    services: ["medical-coding", "charge-payment-posting", "ar-follow-up"],
    faqs: [
      {
        q: "When can an office visit be billed with an in-office procedure?",
        a: "When the documentation shows a significant, separately identifiable evaluation and management service. Our coders review the note and only append the separate-service modifier when the record supports it.",
      },
      {
        q: "How do you handle drug administration charges in the office?",
        a: "We verify the authorization, match the HCPCS code and units to the documented dose, and confirm payer rules for administration services.",
      },
    ],
  },
  {
    slug: "endocrinology",
    name: "Endocrinology",
    icon: "Dna",
    tagline: "Chronic care, testing and education, documented and paid.",
    description:
      "Diabetes and thyroid management rely on frequent visits, laboratory testing, continuous glucose monitoring and structured education — all with documentation and frequency rules.",
    challenges: [
      "Chronic care management and remote monitoring enrollment",
      "Continuous glucose monitor and supply coding",
      "Diabetes self-management training and medical nutrition therapy limits",
    ],
    approach: [
      "Enrollment workflows for care management and remote monitoring",
      "Device and supply billing with documentation review",
      "Education program billing within payer-allowed limits",
    ],
    volume: "500–3,000 claims/month",
    image: "/images/trupaid-cardiology.jpg",
    billingWorkflow: "Distinguish services performed by the practice from outside laboratory or ancillary services and submit only what the record and contract support. Document the clinical assessment, service date, rendering provider and any referral or authorization requirements. Check eligibility and payer-specific coverage before scheduled testing, reconcile denials to the remit and underlying record, and track follow-up for unresolved claims.",
    services: ["medical-billing-rcm", "medical-coding", "financial-reporting"],
    faqs: [
      {
        q: "Can you help us start billing chronic care management?",
        a: "Yes. We set up consent tracking, time documentation and monthly billing cadence so the service meets payer requirements from the first cycle.",
      },
      {
        q: "How are continuous glucose monitors billed?",
        a: "We confirm coverage and prior authorization, then bill the monitor and supplies with the correct codes, units and dates, and follow up on any missing documentation request.",
      },
    ],
  },
  {
    slug: "oncology",
    name: "Oncology & Hematology",
    icon: "Ribbon",
    tagline: "Drug-heavy claims, authorization discipline, careful compliance.",
    description:
      "Oncology claims carry the highest dollar values and the most complex authorization, drug waste and clinical trial rules in the revenue cycle.",
    challenges: [
      "Prior authorization and regimen changes mid-cycle",
      "Drug waste, JW/JZ modifiers and unit calculations",
      "Clinical trial and research billing compliance",
    ],
    approach: [
      "Regimen-level authorization tracking and expiry alerts",
      "Drug unit, waste and modifier review on every infusion claim",
      "Qualified review of research-related charges and documentation",
    ],
    volume: "400–2,500 claims/month",
    image: "/images/trupaid-clinic.jpg",
    billingWorkflow: "Coordinate the documented service, ordering clinician, treatment record, administration details and any separately reported supplies or drugs according to the actual payer contract. Verify eligibility and prior-authorization status for planned treatment before service, retaining the authorization response and approved scope. Reconcile the claim to the medication and administration records, units, dates and locations; investigate denials for authorization, coding, provider or documentation discrepancies before resubmission.",
    services: ["medical-coding", "credentialing-enrollment", "financial-reporting"],
    faqs: [
      {
        q: "How do you keep authorization current when a regimen changes?",
        a: "We track authorizations at the regimen level, with alerts for units remaining and expiry dates. When a regimen changes, the billing lead flags it the same day so the authorization can be updated before the next cycle.",
      },
      {
        q: "How is drug waste handled?",
        a: "Documented waste is billed with the appropriate modifier only when the record supports it, and we review vial sizes and dosing to reduce avoidable waste.",
      },
    ],
  },
  {
    slug: "pulmonology",
    name: "Pulmonology",
    icon: "Wind",
    tagline: "Testing, sleep and infusion — verified before submission.",
    description:
      "Pulmonary function testing, sleep studies, bronchoscopy and infusion therapy depend on medical necessity documentation and durable medical equipment coordination.",
    challenges: [
      "Pulmonary function and sleep study medical necessity",
      "Bronchoscopy and procedure bundling",
      "Oxygen and DME documentation and recertification",
    ],
    approach: [
      "Medical necessity review against payer policy before submission",
      "Procedure and bundling checks with documentation queries",
      "DME paperwork and recertification tracking",
    ],
    volume: "600–3,500 claims/month",
    image: "/images/trupaid-cardiology.jpg",
    billingWorkflow: "For office diagnostics, preserve the order, test record, interpretation and rendering provider details that support the claim. Confirm payer-specific medical-necessity, site-of-service and authorization rules before scheduled testing; do not infer separate reimbursement from the test alone. If denied, compare the remit with the clinical record and submitted service details, then correct or appeal using the payer’s stated requirements.",
    services: ["medical-coding", "ar-follow-up", "credentialing-enrollment"],
    faqs: [
      {
        q: "Why are pulmonary function tests denied so often?",
        a: "Usually for missing medical necessity documentation or the wrong diagnosis linkage. We check the order, the diagnosis and the payer's coverage criteria before the claim is sent.",
      },
      {
        q: "Do you manage oxygen and DME recertification paperwork?",
        a: "Yes. We track recertification dates and required documentation so continuing claims are not interrupted by a missed signature or expiry.",
      },
    ],
  },
  {
    slug: "general-surgery",
    name: "General & Vascular Surgery",
    icon: "Scissors",
    tagline: "Operative notes, assistant surgeons and global periods.",
    description:
      "Surgical practices live and die by accurate operative coding, correct assistant and co-surgeon billing, and disciplined global-period management.",
    challenges: [
      "Operative note coding across multiple procedures",
      "Assistant surgeon, co-surgeon and team billing rules",
      "Post-operative visits inside the global period",
    ],
    approach: [
      "Operative note review by surgical coders before release",
      "Assistant and co-surgeon modifier review by payer policy",
      "Global period tracking for post-op visits and modifiers",
    ],
    volume: "400–2,500 claims/month",
    image: "/images/trupaid-orthopedics.jpg",
    billingWorkflow: "Match the operative report, diagnosis, procedure date, rendering clinicians and facility details to each claim. Check the payer’s current edits for global-period services, assistant participation and related follow-up before billing separately. Verify authorization and referral requirements before scheduled procedures, then reconcile denials against the operative record and contract to identify missing documentation or a claim-data mismatch.",
    services: ["medical-coding", "ar-follow-up", "credentialing-enrollment"],
    faqs: [
      {
        q: "Who reviews our operative notes?",
        a: "Surgical coders read each operative note against the documented approach, findings and repairs, then confirm assistant, implant and multiple-procedure lines before the claim is released.",
      },
      {
        q: "Can you handle locum tenens and assistant surgeon billing?",
        a: "Yes. We handle locum tenens modifiers, reciprocal billing arrangements, and assistant or co-surgeon modifiers according to each payer's policy.",
      },
    ],
  },
  {
    slug: "telehealth",
    name: "Telehealth & Virtual Care",
    icon: "Video",
    tagline: "Place of service, modifiers and licensure — handled.",
    description:
      "Virtual care adds place-of-service rules, audio-video modifiers, originating-site requirements and interstate licensure questions on top of ordinary billing.",
    challenges: [
      "Place of service and audio-video modifier rules",
      "Payer-by-payer telehealth policy differences",
      "Licensure and enrollment across state lines",
    ],
    approach: [
      "Payer matrix for telehealth coverage, modifiers and payment parity",
      "Correct place-of-service and modifier selection per encounter",
      "Multi-state enrollment and credentialing coordination",
    ],
    volume: "400–4,000 claims/month",
    image: "/images/trupaid-technology.jpg",
    billingWorkflow: "Record the service modality, date, rendering clinician, patient location and documentation required by the specific payer. Confirm the plan’s current telehealth coverage, eligible service, place-of-service and modifier rules before claim submission; policies vary and can change. Keep any required consent and supporting note in the practice record, then investigate denials for modality, location, provider or coverage mismatches.",
    services: ["credentialing-enrollment", "medical-billing-rcm", "medical-coding"],
    faqs: [
      {
        q: "How do you keep up with changing telehealth rules?",
        a: "We maintain a payer matrix covering modalities, modifiers, place-of-service codes and payment parity, and review it as payers publish updates so your claims reflect current policy.",
      },
      {
        q: "Can you enroll our providers in more than one state?",
        a: "Yes. Multi-state Medicaid and commercial enrollment is part of our credentialing service, including licensure tracking and revalidation deadlines.",
      },
    ],
  },
  {
    slug: "podiatry",
    name: "Podiatry",
    icon: "Footprints",
    tagline: "Routine foot care versus covered treatment — the split that decides payment.",
    description:
      "Podiatry mixes routine foot care (frequently non-covered), surgical procedures, debridement, DME and diabetic wound care, each with its own coverage criteria and modifier rules.",
    challenges: [
      "Distinguishing routine foot care from medically necessary treatment",
      "Class findings and documentation needed to support coverage",
      "Debridement, nail and callus coding that payers scrutinise closely",
    ],
    approach: [
      "Medical necessity review for routine versus covered foot care before billing",
      "Advance beneficiary notice and patient consent workflow for non-covered services",
      "Procedure, modifier and documentation checks on debridement and surgical claims",
    ],
    volume: "500–3,000 claims/month",
    image: "/images/trupaid-orthopedics.jpg",
    billingWorkflow: "Document the treated foot or site, laterality, assessment, service performed and clinical rationale in the record supporting the claim. Check plan-specific coverage, referral and authorization requirements before scheduled procedures, and confirm that any frequency or medical-necessity criteria are met by the actual documentation. Review payer edits and remittance details for site, modifier, eligibility or missing-record issues; correct only when the record supports the change.",
    services: ["medical-coding", "eligibility-verification", "patient-helpdesk"],
    faqs: [
      {
        q: "How do you handle routine foot care that is not covered?",
        a: "We separate covered treatment from routine care at the claim level. Non-covered services are billed to the patient with advance notice and documented consent, so the insurance claim stays clean.",
      },
      {
        q: "What documentation supports coverage for diabetic foot care?",
        a: "Payers look for the documented class findings and diagnosis support required by their policy. We review the note against those criteria before the claim is sent, and query the clinician where support is missing.",
      },
    ],
  },
  {
    slug: "internal-medicine",
    name: "Internal Medicine",
    icon: "Stethoscope",
    tagline: "High-volume E/M plus chronic care and ancillary services.",
    description:
      "Internal medicine revenue comes from high-volume evaluation and management visits layered with chronic care management, preventive services, labs and in-office procedures.",
    challenges: [
      "E/M level accuracy across a large number of providers and visits",
      "Chronic care management and remote monitoring enrolment and time documentation",
      "Preventive versus problem-oriented visit split billing",
    ],
    approach: [
      "E/M level validation and documentation feedback by provider",
      "Enrolment and monthly billing cadence for chronic care and monitoring services",
      "Preventive and problem-oriented claim separation with correct modifiers",
    ],
    volume: "1,000–6,000 claims/month",
    image: "/images/trupaid-clinic.jpg",
    billingWorkflow: "Tie each service to the documented assessment, rendering clinician, date and any testing or care coordination actually performed. Separate preventive work from evaluation of a distinct problem only when the documentation and payer policy support it. Confirm eligibility, referral and authorization requirements for the patient’s plan, then reconcile claims against remittances and route recurring denials by root cause, owner and next action.",
    services: ["medical-billing-rcm", "medical-coding", "financial-reporting"],
    faqs: [
      {
        q: "Can you help us start billing chronic care management properly?",
        a: "Yes. We set up consent tracking, time documentation and the monthly billing cadence so the service meets payer requirements from the first cycle rather than being retroactively unbillable.",
      },
      {
        q: "How do you improve E/M accuracy across many providers?",
        a: "We audit a sample by provider, share the specific documentation patterns we see, and re-measure. It is education with data, not a blanket rule.",
      },
    ],
  },
  {
    slug: "occupational-therapy",
    name: "Occupational Therapy",
    icon: "PersonStanding",
    tagline: "Timed units, plans of care and visit limits — tracked carefully.",
    description:
      "Occupational therapy billing depends on certified plans of care, accurate timed-unit coding, visit limits and progress documentation that supports continued medical necessity.",
    challenges: [
      "Plan of care certification, recertification and progress reporting deadlines",
      "Timed unit coding and the 8-minute rule across treatment minutes",
      "Visit limits, KX modifier requirements and authorisation tracking",
    ],
    approach: [
      "Plan of care and recertification calendar by patient",
      "Timed code and unit validation against documented treatment minutes",
      "Authorisation and visit-limit tracking before claims are submitted",
    ],
    volume: "500–4,000 claims/month",
    image: "/images/trupaid-therapy.jpg",
    billingWorkflow: "Track the referral, evaluation, plan of care, goals, signed treatment notes, visits or units used and any authorization limits in one service-level record. Verify remaining visits and recertification or referral requirements before providing services when the plan requires them. Reconcile billed timed units to the documented treatment and current payer policy, then follow denials for authorization, provider status, medical necessity or missing progress notes.",
    services: ["medical-coding", "eligibility-verification", "patient-helpdesk"],
    faqs: [
      {
        q: "Do you track recertification dates for us?",
        a: "We keep a plan-of-care calendar and flag charts approaching certification expiry so your therapists can obtain signatures before claims are affected.",
      },
      {
        q: "How do you check timed units?",
        a: "Coders validate total treatment minutes against billed units, apply the 8-minute rule, and confirm the documentation supports each timed code.",
      },
    ],
  },
  {
    slug: "mental-health",
    name: "Mental Health Counselling",
    icon: "HeartHandshake",
    tagline: "Session-based billing with authorisation and patient-pay discipline.",
    description:
      "Therapy and counselling practices bill in sessions, which makes authorisation accuracy, session documentation and patient responsibility management the three drivers of collected revenue.",
    challenges: [
      "Session authorisations expiring or running out of units",
      "Time-based and add-on code documentation",
      "Coinsurance and copay balances that go uncollected",
    ],
    approach: [
      "Authorisation log with units remaining and expiry alerts",
      "Session documentation review for time-based and add-on codes",
      "Patient balance statements and payment plans managed with sensitivity",
    ],
    volume: "300–3,000 claims/month",
    image: "/images/trupaid-behavioral-health.jpg",
    billingWorkflow: "Check the member’s behavioral-health benefit and any authorization or visit limits for the specific plan before services are rendered. Reconcile clinician credentials, service date, documented duration and signed note to the claim and the payer’s current coding policy. Track units and authorization expiry, and review denials for provider enrollment, authorization, time documentation or coverage before deciding whether to correct or appeal.",
    services: ["credentialing-enrollment", "medical-coding", "patient-helpdesk"],
    faqs: [
      {
        q: "How do you keep authorisations from expiring mid-treatment?",
        a: "We track each authorisation by service, units remaining and expiry date, and alert your team early enough to request an extension before a session becomes unbillable.",
      },
      {
        q: "Are statements discreet for mental health clients?",
        a: "Yes. Statements and calls use neutral language, never reference a diagnosis, and follow your practice's privacy preferences.",
      },
    ],
  },
];

export const specialtySlugs = specialtyGroups.map((specialty) => specialty.slug);

export function getSpecialty(slug: string) {
  return specialtyGroups.find((specialty) => specialty.slug === slug);
}
