import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json({ ok: false, error: "Online statement lookup and payment are not available. Please contact the billing office listed on your statement." }, { status: 410 });
}
