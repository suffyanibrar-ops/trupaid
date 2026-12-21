import { isAdminAuthenticated } from "@/lib/admin-auth";
import { NextResponse } from "next/server";
import { getTrafficSummary } from "@/lib/articles";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  try {
    const summary = await getTrafficSummary();
    return NextResponse.json({ ok: true, summary });
  } catch (error) {
    console.error("[admin/analytics]", error);
    return NextResponse.json({ ok: false, error: "Could not load analytics." }, { status: 500 });
  }
}
