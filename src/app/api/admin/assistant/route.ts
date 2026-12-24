import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
export const dynamic = "force-dynamic";
export async function GET() {
 if (!(await isAdminAuthenticated())) return NextResponse.json({ok:false,error:"Unauthorized."},{status:401,headers:{"Cache-Control":"no-store"}});
 return NextResponse.json({ok:true,configured:Boolean(process.env.DEEPSEEK_API_KEY),model:process.env.DEEPSEEK_MODEL||"deepseek-chat"},{headers:{"Cache-Control":"no-store"}});
}
