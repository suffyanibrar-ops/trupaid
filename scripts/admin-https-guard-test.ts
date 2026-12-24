import assert from "node:assert/strict";
async function main() {
 const mutableEnv=process.env as unknown as Record<string,string|undefined>; const oldNode=mutableEnv.NODE_ENV; const oldPhase=mutableEnv.NEXT_PHASE; mutableEnv.NODE_ENV="production"; mutableEnv.NEXT_PHASE="phase-production-build";
 try {
  const { POST }=await import("../src/app/api/admin/session/route");
  const plain=await POST(new Request("http://trupaid.test/api/admin/session",{method:"POST",headers:{host:"trupaid.test","content-type":"application/json",origin:"http://trupaid.test"},body:JSON.stringify({action:"login",passcode:"dummy"})}));
  assert.equal(plain.status,426,"production admin login must reject HTTP before auth/session side effects");assert.equal(plain.headers.has("set-cookie"),false);
  const forwardedHttps=await POST(new Request("http://trupaid.test/api/admin/session",{method:"POST",headers:{host:"trupaid.test","content-type":"application/json",origin:"https://trupaid.test","x-forwarded-proto":"https"},body:JSON.stringify({action:"invalid"})}));
  assert.equal(forwardedHttps.status,422,"trusted TLS proxy indication should pass HTTPS guard and reach request validation");assert.equal(forwardedHttps.headers.has("set-cookie"),false);
  console.log("Admin HTTPS guard passed: plain HTTP rejected with 426 and no cookie; trusted HTTPS proxy header proceeds to validation.");
 } finally { if(oldNode===undefined)delete mutableEnv.NODE_ENV;else mutableEnv.NODE_ENV=oldNode;if(oldPhase===undefined)delete mutableEnv.NEXT_PHASE;else mutableEnv.NEXT_PHASE=oldPhase; }
}
main().catch((error)=>{console.error(error);process.exitCode=1});
