import type { Metadata } from "next";
export const metadata: Metadata = { title: "Book an Appointment | TruPaid Billing", description: "View configured availability and request a service conversation with TruPaid Billing. Do not submit patient or protected health information.", robots: { index: false, follow: false } };
export default function AppointmentsLayout({ children }: Readonly<{ children: React.ReactNode }>) { return children; }
