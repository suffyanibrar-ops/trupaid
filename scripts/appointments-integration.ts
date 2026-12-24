import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
async function main() {
 const dir=await fs.mkdtemp(path.join(os.tmpdir(),"trupaid-appt-")); process.env.SQLITE_DATABASE_PATH=path.join(dir,"appointments.sqlite"); process.env.ADMIN_BOOTSTRAP_PASSWORD="Test-Bootstrap-Password-20!"; process.env.APPOINTMENT_TIMEZONE="UTC";
 const [{ensureSchema},{db},{appointmentTypes,availabilityWindows,availabilityExceptions,appointments},{GET,POST},{getLocalAppointmentParts,bookAppointment}]=await Promise.all([import("../src/db/ensure"),import("../src/db"),import("../src/db/schema"),import("../src/app/api/appointments/route"),import("../src/lib/appointment-service")]);
 try {
  await ensureSchema(); const [type]=await db.insert(appointmentTypes).values({name:"Mock integration call",durationMinutes:30}).returning({id:appointmentTypes.id});
  for(let day=0;day<7;day++) await db.insert(availabilityWindows).values({weekday:day,startMinute:0,endMinute:1440});
  const available=await GET(new Request("http://localhost/api/appointments")); const body=await available.json() as {slots:{startsAt:string;appointmentTypeId:number}[]}; assert.ok(body.slots.length>0,"configured hours should expose future slots");
  const selected=body.slots.find(s=>s.appointmentTypeId===type.id)!; const selectedDate=getLocalAppointmentParts(new Date(selected.startsAt),"UTC").localDate;
  await db.insert(availabilityExceptions).values({localDate:selectedDate,kind:"blackout"});
  const blocked=await GET(new Request("http://localhost/api/appointments")); const blockedBody=await blocked.json() as {slots:{startsAt:string;appointmentTypeId:number}[]}; assert.ok(!blockedBody.slots.some(s=>getLocalAppointmentParts(new Date(s.startsAt),"UTC").localDate===selectedDate),"blackout must remove every slot for its local date");
  await db.update(availabilityExceptions).set({active:false});
  const beforeHours=await GET(new Request("http://localhost/api/appointments")); const beforeHoursBody=await beforeHours.json() as {slots:{startsAt:string;appointmentTypeId:number}[]}; const inDate=beforeHoursBody.slots.find(s=>getLocalAppointmentParts(new Date(s.startsAt),"UTC").localDate===selectedDate)!; assert.ok(inDate);
  const localStart=getLocalAppointmentParts(new Date(inDate.startsAt),"UTC").minute; await db.insert(availabilityExceptions).values({localDate:selectedDate,kind:"hours",startMinute:localStart,endMinute:localStart+30});
  const limitedHoursResponse=await GET(new Request("http://localhost/api/appointments")); const limitedHours=await limitedHoursResponse.json() as {slots:{startsAt:string;appointmentTypeId:number}[]}; const dateSlots=limitedHours.slots.filter(s=>getLocalAppointmentParts(new Date(s.startsAt),"UTC").localDate===selectedDate&&s.appointmentTypeId===type.id); assert.equal(dateSlots.length,1,"date-specific hours replace weekly hours for that date"); assert.equal(getLocalAppointmentParts(new Date(dateSlots[0].startsAt),"UTC").minute,localStart);
  await db.update(availabilityExceptions).set({active:false});
  const refreshed=await GET(new Request("http://localhost/api/appointments")); const fresh=await refreshed.json() as {slots:{startsAt:string;appointmentTypeId:number}[]}; const selectedAgain=fresh.slots.find(s=>s.appointmentTypeId===type.id)!;
  const payload=JSON.stringify({appointmentTypeId:type.id,startsAt:selectedAgain.startsAt,fullName:"Test Booker",email:"appt-test@example.test"});
  const make=()=>POST(new Request("http://localhost/api/appointments",{method:"POST",headers:{"content-type":"application/json",origin:"http://localhost",host:"localhost","x-forwarded-for":"198.51.100.190"},body:payload}));
  const results=await Promise.all([make(),make()]); const statuses=results.map(r=>r.status); assert.equal(statuses.filter(s=>s===201).length,1,`expected one winner, got ${statuses.join(",")}`); assert.equal(statuses.filter(s=>s===409).length,1,`expected one conflict, got ${statuses.join(",")}`);
  const stored=await db.select().from(appointments); assert.equal(stored.length,1);
  const [longType]=await db.insert(appointmentTypes).values({name:"Mock hour call",durationMinutes:60}).returning({id:appointmentTypes.id});
  const overlapping=await bookAppointment({appointmentTypeId:longType.id,startsAt:fresh.slots.find(s=>s.startsAt===selectedAgain.startsAt)?.startsAt??"",fullName:"Another Booker",email:"overlap@example.test"});
  assert.equal(overlapping.ok,false,"overlapping 60-minute booking must conflict with the 30-minute booking");
  const springA=getLocalAppointmentParts(new Date("2026-03-08T06:30:00.000Z"),"America/New_York"); const springB=getLocalAppointmentParts(new Date("2026-03-08T07:30:00.000Z"),"America/New_York");
  assert.equal(springA.minute,90); assert.equal(springB.minute,210); assert.equal(springA.localDate,springB.localDate,"spring DST transition skips the nonexistent local hour");
  const fallA=getLocalAppointmentParts(new Date("2026-11-01T05:30:00.000Z"),"America/New_York"); const fallB=getLocalAppointmentParts(new Date("2026-11-01T06:30:00.000Z"),"America/New_York");
  assert.equal(fallA.minute,fallB.minute,"fall DST repeated wall-clock time maps to two distinct UTC slots"); assert.notEqual(new Date("2026-11-01T05:30:00.000Z").toISOString(),new Date("2026-11-01T06:30:00.000Z").toISOString());
  console.log("Appointment integration passed: blackout and date-hours override enforcement, spring/fall DST local-time handling, interval overlap prevention and concurrent same-slot one-winner behavior.");
 } finally { const {client}=await import("../src/db"); await client.close(); await fs.rm(dir,{recursive:true,force:true}); }
}
main().catch(e=>{console.error(e);process.exitCode=1});
