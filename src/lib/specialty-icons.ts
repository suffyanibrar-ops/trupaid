/** One visually distinct, semantically relevant Lucide icon for each specialty slug. */
export const SPECIALTY_ICON_BY_SLUG = {
  "primary-care": "Stethoscope",
  "behavioral-health": "HeartHandshake",
  cardiology: "HeartPulse",
  orthopedics: "Bone",
  pediatrics: "Baby",
  dermatology: "ScanFace",
  "pain-management": "Syringe",
  "physical-therapy": "Dumbbell",
  "urgent-care": "Hospital",
  gastroenterology: "Microscope",
  neurology: "Activity",
  "obstetrics-gynecology": "Venus",
  ophthalmology: "Eye",
  "otolaryngology-ent": "Ear",
  urology: "Droplets",
  endocrinology: "Dna",
  oncology: "Ribbon",
  pulmonology: "Wind",
  "general-surgery": "Scissors",
  telehealth: "Video",
  podiatry: "Footprints",
  "internal-medicine": "BriefcaseMedical",
  "occupational-therapy": "HandHelping",
  "mental-health": "Brain",
} as const;

export type SpecialtySlug = keyof typeof SPECIALTY_ICON_BY_SLUG;
export type SpecialtyIconName = (typeof SPECIALTY_ICON_BY_SLUG)[SpecialtySlug];

export function specialtyIcon(slug: string): SpecialtyIconName {
  const icon = SPECIALTY_ICON_BY_SLUG[slug as SpecialtySlug];
  if (!icon) throw new Error(`No specialty icon registered for slug: ${slug}`);
  return icon;
}
