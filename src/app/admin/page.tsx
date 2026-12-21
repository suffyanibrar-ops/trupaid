import type { Metadata } from "next";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { AdminConsole } from "./admin-console";

export const metadata: Metadata = {
  title: "Revenue Console",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const authenticated = await isAdminAuthenticated();

  return (
    <div className="min-h-screen gradient-cream">
      <AdminConsole initiallyAuthenticated={authenticated} />
    </div>
  );
}
