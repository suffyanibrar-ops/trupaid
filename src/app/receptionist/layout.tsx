import type { Metadata } from "next";
export const metadata: Metadata = { title: "TruPaid Service Assistant", description: "Ask general questions about TruPaid Billing services. This assistant is not medical advice and cannot access patient accounts or records.", robots: { index: false, follow: false } };
export default function ReceptionistLayout({ children }: Readonly<{ children: React.ReactNode }>) { return children; }
