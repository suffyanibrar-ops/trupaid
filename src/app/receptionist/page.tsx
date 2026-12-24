"use client";
import * as React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/fields";
type Message = { role: "user" | "assistant"; content: string };
type Available = { type: "availability"; appointmentTypeId: number; appointmentType: string; timezone: string | null; slots: { startsAt: string; appointmentTypeId: number }[] };
type Action = { type: string; status?: string; appointmentTypeId?: number; appointmentType?: string; timezone?: string | null; slots?: Available["slots"] };
type RecognitionResultEvent = Event & { results: ArrayLike<ArrayLike<{ transcript: string }>> };
type Recognition = { lang: string; onresult: ((event: RecognitionResultEvent) => void) | null; onerror: (() => void) | null; start: () => void };
export default function ReceptionistPage() {
  const [messages, setMessages] = React.useState<Message[]>([]); const [input, setInput] = React.useState(""); const [busy, setBusy] = React.useState(false); const [error, setError] = React.useState(""); const [voice, setVoice] = React.useState("");
  const [contactConsent, setContactConsent] = React.useState(false); const [contactName, setContactName] = React.useState(""); const [contactEmail, setContactEmail] = React.useState(""); const [available, setAvailable] = React.useState<Available[]>([]);
  const [pendingSlot, setPendingSlot] = React.useState<{ appointmentTypeId: number; startsAt: string; timezone: string; typeName: string } | null>(null); const [bookingName, setBookingName] = React.useState(""); const [bookingEmail, setBookingEmail] = React.useState(""); const [bookingConsent, setBookingConsent] = React.useState(false);
  const speech = typeof window !== "undefined" ? window as Window & { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition } : null;
  async function send(text = input, extra: Record<string, unknown> = {}) {
    const value = text.trim(); if (!value || busy) return;
    const next = [...messages, { role: "user" as const, content: value }].slice(-12); setMessages(next); setInput(""); setBusy(true); setError("");
    try {
      const r = await fetch("/api/assistant", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: next, contactConsent, contactName, contactEmail, ...extra }) });
      const d = await r.json() as { ok?: boolean; message?: string; error?: string; actions?: Action[] };
      if (!r.ok) throw new Error(d.error ?? "Receptionist unavailable.");
      setMessages([...next, { role: "assistant", content: d.message ?? "Please contact our team." }]);
      for (const action of d.actions ?? []) {
        if (action.type === "availability" && action.appointmentTypeId && action.slots && action.timezone) {
          setAvailable((current) => [...current.filter((item) => item.appointmentTypeId !== action.appointmentTypeId), { type: "availability", appointmentTypeId: action.appointmentTypeId!, appointmentType: action.appointmentType ?? "Appointment", timezone: action.timezone!, slots: action.slots! }]);
        }
        if (action.type === "appointment" && action.status === "booked") { setPendingSlot(null); setBookingConsent(false); setAvailable([]); }
      }
    } catch (e) { setError(e instanceof Error ? e.message : "Receptionist unavailable."); }
    finally { setBusy(false); }
  }
  async function submitBooking(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (!pendingSlot || !bookingConsent) return;
    await send(`Please book this selected appointment at ${pendingSlot.startsAt}.`, { bookingConsent: true, selectedAppointment: { appointmentTypeId: pendingSlot.appointmentTypeId, startsAt: pendingSlot.startsAt }, bookingName, bookingEmail });
  }
  function startVoice() {
    const Ctor = speech?.SpeechRecognition ?? speech?.webkitSpeechRecognition;
    if (!Ctor) { setVoice("Speech recognition is not supported in this browser. You can type instead."); return; }
    const recognition = new Ctor(); recognition.lang = "en-US"; recognition.onresult = (event: RecognitionResultEvent) => { const spoken = event.results[0]?.[0]?.transcript ?? ""; setInput(spoken); setVoice("Speech recognized. Review the text, then choose Send."); };
    recognition.onerror = () => setVoice("Speech recognition was unavailable. Please type instead."); recognition.start(); setVoice("Listening…");
  }
  function speak(text: string) { if (!("speechSynthesis" in window)) { setVoice("Spoken playback is not supported in this browser."); return; } window.speechSynthesis.cancel(); window.speechSynthesis.speak(new SpeechSynthesisUtterance(text)); }
  return <main className="shell py-14"><section className="mx-auto max-w-3xl rounded-3xl border border-line bg-paper p-5 shadow-soft sm:p-8">
    <p className="text-xs font-bold uppercase tracking-widest text-evergreen">TruPaid service assistant</p><h1 className="mt-2 font-display text-3xl font-semibold text-heading">How can we help?</h1>
    <p className="mt-3 text-sm leading-6 text-muted">Ask about general business services or configured appointment availability. This assistant is not medical advice and cannot access patient accounts, claims or records. Do not share protected health information.</p>
    <div className="mt-6 min-h-52 space-y-3" aria-live="polite">{messages.map((m, i) => <div key={i} className={`max-w-[90%] rounded-2xl p-4 text-sm leading-6 ${m.role === "user" ? "ml-auto bg-evergreen text-white" : "bg-sage text-heading"}`}><p>{m.content}</p>{m.role === "assistant" ? <button type="button" className="mt-2 text-xs font-semibold underline" onClick={() => speak(m.content)}>Play response</button> : null}</div>)}{messages.length === 0 ? <p className="pt-8 text-center text-sm text-faint">For a person, call <a className="underline" href="tel:+18607819987">+1 860-781-9987</a>.</p> : null}</div>
    {available.map((group) => <div key={group.appointmentTypeId} className="mt-4 rounded-xl border border-line p-4"><h2 className="font-semibold">{group.appointmentType} · available times ({group.timezone})</h2><div className="mt-3 flex flex-wrap gap-2">{group.slots.map((slot) => <Button key={slot.startsAt} type="button" variant="secondary" onClick={() => { setPendingSlot({ appointmentTypeId: group.appointmentTypeId, startsAt: slot.startsAt, timezone: group.timezone!, typeName: group.appointmentType }); setBookingConsent(false); }}>{new Intl.DateTimeFormat(undefined, { year: "numeric", month: "short", day: "numeric", hour: "numeric", minute: "2-digit", timeZone: group.timezone!, timeZoneName: "short" }).format(new Date(slot.startsAt))}</Button>)}</div></div>)}
    {pendingSlot ? <form onSubmit={submitBooking} className="mt-4 rounded-xl border border-evergreen/30 bg-sage/50 p-4"><h2 className="font-semibold">Book {pendingSlot.typeName}</h2><p className="mt-1 text-sm text-muted">{new Intl.DateTimeFormat(undefined, { weekday: "long", year: "numeric", month: "long", day: "numeric", hour: "numeric", minute: "2-digit", timeZone: pendingSlot.timezone, timeZoneName: "short" }).format(new Date(pendingSlot.startsAt))}</p><div className="mt-3 grid gap-3 sm:grid-cols-2"><div><Label htmlFor="assistant-book-name">Your name</Label><Input id="assistant-book-name" required maxLength={160} value={bookingName} onChange={(e) => setBookingName(e.target.value)} /></div><div><Label htmlFor="assistant-book-email">Email</Label><Input id="assistant-book-email" type="email" required maxLength={254} value={bookingEmail} onChange={(e) => setBookingEmail(e.target.value)} /></div></div><label className="mt-3 flex items-start gap-2 text-sm text-muted"><input type="checkbox" required checked={bookingConsent} onChange={(e) => setBookingConsent(e.target.checked)} /><span>I want to book this exact selected time. I understand it is confirmed only if saved successfully.</span></label><div className="mt-3 flex gap-2"><Button type="submit" disabled={busy || !bookingConsent}>{busy ? "Saving…" : "Confirm booking"}</Button><Button type="button" variant="secondary" onClick={() => setPendingSlot(null)}>Cancel</Button></div></form> : null}
    <form className="mt-5 flex gap-2" onSubmit={(e) => { e.preventDefault(); void send(); }}><Input aria-label="Your question" value={input} onChange={(e) => setInput(e.target.value)} maxLength={1800} placeholder="Ask a general service question…"/><Button type="submit" disabled={busy || !input.trim()}>{busy ? "Sending…" : "Send"}</Button></form>
    <div className="mt-3 flex flex-wrap items-center gap-3"><Button type="button" variant="secondary" onClick={startVoice}>Use speech input</Button><span role="status" className="text-xs text-muted">{voice}</span><Link href="/appointments" className="text-sm font-semibold text-evergreen underline">Open appointment booking page</Link></div>
    <fieldset className="mt-6 rounded-xl border border-line p-4"><legend className="px-1 text-sm font-semibold">Optional human follow-up</legend><label className="flex items-start gap-2 text-sm text-muted"><input type="checkbox" checked={contactConsent} onChange={(e) => setContactConsent(e.target.checked)}/><span>I agree TruPaid may contact me about this business-services inquiry. Do not include patient or health information.</span></label>{contactConsent ? <div className="mt-3 grid gap-3 sm:grid-cols-2"><Input aria-label="Your name for follow-up" value={contactName} onChange={(e) => setContactName(e.target.value)} maxLength={160} placeholder="Your name"/><Input aria-label="Your email for follow-up" type="email" value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} maxLength={254} placeholder="Email address"/></div> : null}</fieldset>
    {error ? <p role="alert" className="mt-3 text-sm text-clay">{error}</p> : null}<p className="mt-4 text-xs text-faint">Speech recognition is browser-dependent and may use a vendor speech service. Text entry is always available. No booking is promised until the server confirms it was saved.</p>
  </section></main>;
}
