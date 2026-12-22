import type { Metadata } from "next";
import { isAdminSessionValid } from "@/lib/admin-auth";
import { db } from "@/db";
import { adminCredentials } from "@/db/schema";
import { AdminConsole } from "./admin-console";

export const metadata: Metadata = {
  title: "Revenue Console",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const authenticated = await isAdminSessionValid();
  const [credential] = authenticated ? await db.select({ mustChangePassword: adminCredentials.mustChangePassword }).from(adminCredentials).limit(1) : [];

  return (
    <div className="min-h-screen gradient-cream">
      <AdminConsole initiallyAuthenticated={authenticated} initiallyMustChangePassword={credential?.mustChangePassword ?? false} />
    </div>
  );
}
