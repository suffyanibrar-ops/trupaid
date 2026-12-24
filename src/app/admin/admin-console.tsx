"use client";

import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  CalendarDays,
  Check,
  CheckCircle2,
  Eye,
  FileText,
  Globe2,
  LayoutDashboard,
  Loader2,
  Settings,
  LogOut,
  Mail,
  Monitor,
  Newspaper,
  Pencil,
  Phone,
  Plus,
  RefreshCw,
  Search,
  Smartphone,
  Trash2,
  TrendingUp,
} from "lucide-react";
import Link from "next/link";
import * as React from "react";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/fields";
import { cn, formatDate } from "@/lib/utils";
import { Photo } from "@/components/photo";

type Lead = {
  id: number;
  fullName: string;
  email: string;
  phone: string | null;
  practiceName: string | null;
  specialty: string | null;
  service: string | null;
  providers: string | null;
  currentSetup: string | null;
  intent: string | null;
  monthlyClaims: string | null;
  monthlyCollections: string | null;
  estimatedRecovery: string | null;
  message: string | null;
  source: string;
  status: string;
  createdAt: string;
};

type Article = {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  author: string;
  authorRole: string;
  image: string;
  readTime: string;
  contentMarkdown: string;
  status: string;
  featured: boolean;
  views: number;
  publishedAt: string | null;
  updatedAt: string;
};

type Traffic = {
  views7d: number;
  views30d: number;
  previous7d: number;
  mobileShare: number;
  newLeads7d: number;
  totalLeads: number;
  uniquePaths: number;
  series: { date: string; views: number }[];
  topPages: { path: string; views: number }[];
  devices: { device: string; views: number }[];
  referrers: { referrer: string; views: number }[];
  conversions: { name: string; count: number }[];
  leadsBySource: { source: string; count: number }[];
};

const statuses = ["new", "contacted", "qualified", "won", "closed"];
const tabs = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "enquiries", label: "Enquiries", icon: Mail },
  { id: "appointments", label: "Appointments", icon: CalendarDays },
  { id: "articles", label: "Articles", icon: Newspaper },
  { id: "settings", label: "Settings", icon: Settings },
] as const;

type TabId = (typeof tabs)[number]["id"];

const emptyDraft = {
  id: 0,
  title: "",
  slug: "",
  excerpt: "",
  category: "Denial Management",
  author: "TruPaid Revenue Team",
  authorRole: "RCM leadership",
  image: "/images/trupaid-hero-team.jpg",
  readTime: "",
  content: "",
  status: "draft",
  featured: false,
};

export function AdminConsole({ initiallyAuthenticated, initiallyMustChangePassword }: { initiallyAuthenticated: boolean; initiallyMustChangePassword: boolean }) {
  const [authenticated, setAuthenticated] = React.useState(initiallyAuthenticated);
  const [mustChangePassword, setMustChangePassword] = React.useState(initiallyMustChangePassword);
  const [passwordMessage, setPasswordMessage] = React.useState("");
  const [passwordError, setPasswordError] = React.useState("");
  const [changingPassword, setChangingPassword] = React.useState(false);
  const [currentPassword, setCurrentPassword] = React.useState("");
  const [newPassword, setNewPassword] = React.useState("");
  const [confirmPassword, setConfirmPassword] = React.useState("");
  const [passcode, setPasscode] = React.useState("");
  const [loginError, setLoginError] = React.useState("");
  const [loggingIn, setLoggingIn] = React.useState(false);
  const [tab, setTab] = React.useState<TabId>(initiallyMustChangePassword ? "settings" : "overview");

  const [appointments, setAppointments] = React.useState<{ id: number; fullName: string; email: string; startsAt: string; timezone: string; status: string }[]>([]);
  const [appointmentTypes, setAppointmentTypes] = React.useState<{ id: number; name: string; durationMinutes: number; active: boolean }[]>([]);
  const [availabilityWindows, setAvailabilityWindows] = React.useState<{ id: number; weekday: number; startMinute: number; endMinute: number; active: boolean }[]>([]);
  const [availabilityExceptions, setAvailabilityExceptions] = React.useState<{ id: number; localDate: string; kind: string; startMinute: number | null; endMinute: number | null; reason: string | null; active: boolean }[]>([]);
  const [appointmentTimezone, setAppointmentTimezone] = React.useState("");
  const [leads, setLeads] = React.useState<Lead[]>([]);
  const [leadPage, setLeadPage] = React.useState(1);
  const [leadPages, setLeadPages] = React.useState(1);
  const [leadTotal, setLeadTotal] = React.useState(0);
  const [pipelineValue, setPipelineValue] = React.useState(0);
  const [traffic, setTraffic] = React.useState<Traffic | null>(null);
  const [articles, setArticles] = React.useState<Article[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState("");
  const [activeLead, setActiveLead] = React.useState<Lead | null>(null);
  const [query, setQuery] = React.useState("");
  const [emailStatus, setEmailStatus] = React.useState<{ configured: boolean; senderConfigured: boolean } | null>(null);
  const [emailNotifications, setEmailNotifications] = React.useState<{ id: number; kind: string; recipient: string; status: string; attempts: number; lastError: string | null }[]>([]);
  const [emailTestTo, setEmailTestTo] = React.useState("");
  const [emailNotice, setEmailNotice] = React.useState("");
  const [emailTesting, setEmailTesting] = React.useState(false);
  const [scheduleNotice, setScheduleNotice] = React.useState("");
  const [assistantConfigured, setAssistantConfigured] = React.useState<boolean | null>(null);

  const [draft, setDraft] = React.useState({ ...emptyDraft });
  const [editingId, setEditingId] = React.useState<number | null>(null);
  const [saving, setSaving] = React.useState(false);
  const [notice, setNotice] = React.useState("");
  const [showEditor, setShowEditor] = React.useState(false);

  const loadLeads = React.useCallback(async () => {
    const response = await fetch(`/api/leads?page=${leadPage}&limit=50&q=${encodeURIComponent(query.trim())}`, { cache: "no-store" });
    const data = (await response.json().catch(() => ({}))) as { ok?: boolean; leads?: Lead[]; pagination?: { pages?: number; total?: number }; pipelineValue?: number };
    if (response.ok && data.ok) {
      setLeads(data.leads ?? []);
      setLeadPages(data.pagination?.pages ?? 1);
      setLeadTotal(data.pagination?.total ?? 0);
      setPipelineValue(data.pipelineValue ?? 0);
    } else if (response.status === 401) {
      setAuthenticated(false);
    }
  }, [leadPage, query]);

  const loadTraffic = React.useCallback(async () => {
    const response = await fetch("/api/admin/analytics", { cache: "no-store" });
    const data = (await response.json().catch(() => ({}))) as { ok?: boolean; summary?: Traffic };
    if (response.ok && data.ok && data.summary) setTraffic(data.summary);
  }, []);

  const loadEmailStatus = React.useCallback(async () => {
    const response = await fetch("/api/admin/email", { cache: "no-store" });
    const data = (await response.json().catch(() => ({}))) as { email?: { configured: boolean; senderConfigured: boolean }; notifications?: typeof emailNotifications };
    if (response.ok) { setEmailStatus(data.email ?? null); setEmailNotifications(data.notifications ?? []); }
  }, []);

  const loadAppointments = React.useCallback(async () => {
    const response = await fetch("/api/appointments?admin=1", { cache: "no-store" });
    const data = (await response.json().catch(() => ({}))) as { ok?: boolean; appointments?: typeof appointments; types?: typeof appointmentTypes; windows?: typeof availabilityWindows; exceptions?: typeof availabilityExceptions; timezone?: string | null };
    if (response.ok && data.ok) { setAppointments(data.appointments ?? []); setAppointmentTypes(data.types ?? []); setAvailabilityWindows(data.windows ?? []); setAvailabilityExceptions(data.exceptions ?? []); setAppointmentTimezone(data.timezone ?? ""); }
  }, []);

  const loadArticles = React.useCallback(async () => {
    const response = await fetch("/api/admin/articles", { cache: "no-store" });
    const data = (await response.json().catch(() => ({}))) as { ok?: boolean; articles?: Article[] };
    if (response.ok && data.ok) setArticles(data.articles ?? []);
  }, []);

  const refresh = React.useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      await Promise.all([loadLeads(), loadTraffic(), loadArticles(), loadAppointments()]);
    } catch {
      setError("Some data could not be loaded. Try refreshing.");
    } finally {
      setLoading(false);
    }
  }, [loadLeads, loadTraffic, loadArticles, loadAppointments]);

  React.useEffect(() => {
    if (!authenticated || mustChangePassword) return;
    const timer = setTimeout(() => {
      void loadEmailStatus().catch(() => setEmailStatus(null));
      void fetch("/api/admin/assistant", { cache: "no-store" }).then((response) => response.json()).then((data: { configured?: boolean }) => setAssistantConfigured(data.configured ?? false)).catch(() => setAssistantConfigured(null));
    }, 0);
    return () => clearTimeout(timer);
  }, [authenticated, mustChangePassword, loadEmailStatus]);

  React.useEffect(() => {
    if (!authenticated || mustChangePassword) return;
    const timer = setTimeout(() => void refresh(), 0);
    return () => clearTimeout(timer);
  }, [authenticated, mustChangePassword, refresh]);

  const login = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoggingIn(true);
    setLoginError("");
    const response = await fetch("/api/admin/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ passcode, action: "login" }),
    });
    const data = (await response.json().catch(() => ({}))) as { ok?: boolean; error?: string; mustChangePassword?: boolean };
    setLoggingIn(false);
    if (response.ok && data.ok) {
      setAuthenticated(true);
      setMustChangePassword(Boolean(data.mustChangePassword));
      if (data.mustChangePassword) setTab("settings");
      setPasscode("");
    } else {
      setLoginError(data.error ?? "Incorrect passcode.");
    }
  };

  const changePassword = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setChangingPassword(true); setPasswordError(""); setPasswordMessage("");
    try {
      const response = await fetch("/api/admin/password", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ currentPassword, newPassword, confirmPassword }) });
      const result = (await response.json().catch(() => ({}))) as { ok?: boolean; error?: string; message?: string };
      if (!response.ok || !result.ok) throw new Error(result.error ?? "Password change failed.");
      setMustChangePassword(false); setPasswordMessage(result.message ?? "Password updated.");
      setCurrentPassword(""); setNewPassword(""); setConfirmPassword(""); setTab("overview");
    } catch (error) { setPasswordError(error instanceof Error ? error.message : "Password change failed."); }
    finally { setChangingPassword(false); }
  };

  const saveAppointmentSetting = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault(); const form = event.currentTarget; const kind = form.dataset.kind; const values = new FormData(form);
    const payload = kind === "type" ? { kind, name: String(values.get("name") ?? ""), durationMinutes: Number(values.get("durationMinutes")) } : kind === "window" ? { kind, weekday: Number(values.get("weekday")), startMinute: Number(values.get("startMinute")), endMinute: Number(values.get("endMinute")) } : kind === "timezone" ? { kind, timezone: String(values.get("timezone") ?? "") } : { kind, localDate: String(values.get("localDate") ?? ""), startMinute: Number(values.get("startMinute")), endMinute: Number(values.get("endMinute")), reason: String(values.get("reason") ?? "") };
    setScheduleNotice("");
    try { const response = await fetch("/api/admin/appointments", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) }); const result = (await response.json().catch(() => ({}))) as { ok?: boolean; error?: string }; if (!response.ok) throw new Error(result.error ?? "Could not save schedule setting."); setScheduleNotice("Appointment setting saved."); form.reset(); await refresh(); }
    catch (error) { setScheduleNotice(error instanceof Error ? error.message : "Could not save schedule setting."); }
  };

  const sendEmailTest = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setEmailTesting(true); setEmailNotice("");
    try {
      const response = await fetch("/api/admin/email", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ to: emailTestTo }) });
      const result = (await response.json().catch(() => ({}))) as { ok?: boolean; message?: string; error?: string };
      setEmailNotice(response.ok ? result.message ?? "Test email accepted." : result.error ?? "Email test failed."); await loadEmailStatus();
    } catch { setEmailNotice("Email test could not reach the server."); }
    finally { setEmailTesting(false); }
  };

  const logout = async () => {
    let failure = "";
    try {
      const response = await fetch("/api/admin/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "logout" }),
      });
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) failure = data.error ?? "Server-side logout could not be confirmed. Revoke the session when the service is available.";
    } catch {
      failure = "Server-side logout could not be confirmed. Revoke the session when the service is available.";
    }
    setAuthenticated(false);
    setLoginError(failure);
    setLeads([]);
    setLeadTotal(0);
    setPipelineValue(0);
    setArticles([]);
    setTraffic(null);
  };

  const updateStatus = async (id: number, status: string) => {
    const previous = leads.find((lead) => lead.id === id)?.status;
    setLeads((items) => items.map((lead) => (lead.id === id ? { ...lead, status } : lead)));
    try {
      const response = await fetch("/api/leads", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      if (!response.ok) throw new Error("Lead status update failed.");
    } catch {
      setLeads((items) => items.map((lead) => (lead.id === id && previous ? { ...lead, status: previous } : lead)));
      setError("The enquiry status could not be saved. Please retry.");
    }
  };

  const startNew = () => {
    setDraft({ ...emptyDraft });
    setEditingId(null);
    setNotice("");
    setShowEditor(true);
  };

  const startEdit = (article: Article) => {
    setDraft({
      id: article.id,
      title: article.title,
      slug: article.slug,
      excerpt: article.excerpt,
      category: article.category,
      author: article.author,
      authorRole: article.authorRole,
      image: article.image,
      readTime: article.readTime,
      content: article.contentMarkdown,
      status: article.status,
      featured: article.featured,
    });
    setEditingId(article.id);
    setNotice("");
    setShowEditor(true);
  };

  const saveArticle = async (publish?: boolean) => {
    if (!draft.title.trim() || !draft.content.trim()) {
      setNotice("Add a title and some content before saving.");
      return;
    }
    setSaving(true);
    setNotice("");
    const payload = { ...draft, status: publish ? "published" : draft.status };
    const response = await fetch("/api/admin/articles", {
      method: editingId ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editingId ? { ...payload, id: editingId } : payload),
    });
    const data = (await response.json().catch(() => ({}))) as { ok?: boolean; error?: string };
    setSaving(false);
    if (response.ok && data.ok) {
      setNotice(publish ? "Published — it is live on the blog." : "Saved.");
      await loadArticles();
      if (publish) {
        setShowEditor(false);
        setEditingId(null);
        setDraft({ ...emptyDraft });
      }
    } else {
      setNotice(data.error ?? "Could not save the article.");
    }
  };

  const togglePublish = async (article: Article) => {
    const nextStatus = article.status === "published" ? "draft" : "published";
    await fetch("/api/admin/articles", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: article.id, status: nextStatus }),
    });
    await loadArticles();
  };

  const deleteArticle = async (article: Article) => {
    await fetch(`/api/admin/articles?id=${article.id}`, { method: "DELETE" });
    if (editingId === article.id) {
      setShowEditor(false);
      setEditingId(null);
    }
    await loadArticles();
  };

  /* ---------------------------------------------------------------- */
  /* Login                                                            */
  /* ---------------------------------------------------------------- */

  if (!authenticated) {
    return (
      <div className="flex min-h-[78vh] items-center justify-center px-5 py-16">
        <div className="w-full max-w-sm">
          <div className="flex items-center gap-2.5">
            <Photo src="/brand/mark-dark.png" alt="" aria-hidden className="h-9 w-auto" />
            <div>
              <p className="font-display text-[0.95rem] font-bold tracking-tight text-heading">TruPaid</p>
              <p className="text-[0.52rem] font-bold uppercase tracking-[0.24em] text-faint">Billing Services</p>
            </div>
          </div>
          <h1 className="mt-7 font-display text-[1.9rem] font-semibold leading-tight tracking-[-0.03em] text-heading">
            Owner console
          </h1>
          <p className="mt-1.5 text-[0.88rem] leading-relaxed text-muted">
            Enquiries, website traffic and article publishing — in one place.
          </p>
          <form onSubmit={login} className="mt-6">
            <Label htmlFor="passcode">Admin password</Label>
            <Input
              id="passcode"
              type="password"
              value={passcode}
              onChange={(event) => setPasscode(event.target.value)}
              placeholder="••••••••"
              autoComplete="current-password"
            />
            {loginError ? <p className="mt-1 text-xs font-medium text-clay">{loginError}</p> : null}
            <Button type="submit" className="mt-4 w-full" disabled={loggingIn}>
              {loggingIn ? <Loader2 className="size-4 animate-spin" /> : "Unlock console"}
            </Button>
          </form>
          <p className="mt-4 rounded-xl bg-sage/70 p-3 text-[0.74rem] leading-relaxed text-muted">
            Admin access uses a securely hashed bootstrap password and signed, revocable sessions. Change the bootstrap password at first login.
          </p>
          <Link href="/" className="mt-4 inline-flex items-center gap-1.5 text-[0.78rem] font-semibold text-evergreen">
            <ArrowLeft className="size-3.5" /> Back to website
          </Link>
        </div>
      </div>
    );
  }

  /* ---------------------------------------------------------------- */
  /* Derived data                                                     */
  /* ---------------------------------------------------------------- */

  const filteredLeads = leads.filter((lead) => {
    if (!query.trim()) return true;
    const haystack = `${lead.fullName} ${lead.email} ${lead.practiceName ?? ""} ${lead.specialty ?? ""} ${lead.source}`.toLowerCase();
    return haystack.includes(query.toLowerCase());
  });
  const pipeline = pipelineValue;
  const trend = traffic && traffic.previous7d > 0
    ? Math.round(((traffic.views7d - traffic.previous7d) / traffic.previous7d) * 100)
    : 0;
  const published = articles.filter((article) => article.status === "published").length;
  const drafts = articles.filter((article) => article.status !== "published").length;
  const maxSeries = Math.max(1, ...(traffic?.series.map((point) => point.views) ?? [1]));

  return (
    <div className="shell py-8 sm:py-10">
      {/* header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link href="/" className="inline-flex items-center gap-1.5 text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-evergreen">
            <ArrowLeft className="size-3" /> Back to website
          </Link>
          <h1 className="mt-3 font-display text-[1.9rem] font-semibold leading-none tracking-[-0.035em] text-heading sm:text-[2.2rem]">
            Owner console
          </h1>
          <p className="mt-1.5 text-[0.86rem] text-muted">
            Live enquiries, 30-day traffic and your editorial library.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" onClick={() => void refresh()} disabled={loading}>
            {loading ? <Loader2 className="size-3.5 animate-spin" /> : <RefreshCw className="size-3.5" />} Refresh
          </Button>
          <Button variant="secondary" size="sm" onClick={() => void logout()}>
            <LogOut className="size-3.5" /> Sign out
          </Button>
        </div>
      </div>

      {/* tabs */}
      <div className="mt-6 flex gap-1 overflow-x-auto rounded-full border border-line bg-paper p-1">
        {tabs.filter((item) => !mustChangePassword || item.id === "settings").map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={cn(
                "flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full px-4 py-2.5 text-[0.82rem] font-semibold transition-colors",
                active ? "bg-evergreen text-paper" : "text-heading/65 hover:bg-sage",
              )}
            >
              <item.icon className="size-4" />
              {item.label}
              {item.id === "enquiries" && leads.length ? (
                <span className={cn("rounded-full px-1.5 py-0.5 text-[0.6rem]", active ? "bg-white/20" : "bg-mint text-pine")}>
                  {leadTotal}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      {error ? <p className="mt-4 rounded-xl border border-clay/30 bg-clay/5 p-3 text-sm text-clay">{error}</p> : null}

      {tab === "appointments" ? (
        <section className="mt-6 rounded-2xl border border-line bg-paper p-5" aria-labelledby="appointments-title">
          <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 id="appointments-title" className="text-xl font-semibold text-heading">Appointment calendar</h2><p className="mt-1 text-sm text-muted">All times are displayed in each appointment&apos;s configured timezone.</p></div><Button variant="secondary" size="sm" onClick={() => void refresh()}>Refresh appointments</Button></div>
          <div className="mt-4 overflow-x-auto"><table className="w-full min-w-[680px] text-left text-sm"><thead><tr className="border-b border-line text-xs uppercase text-faint"><th className="p-3">Date & time</th><th className="p-3">Contact</th><th className="p-3">Status</th><th className="p-3">Action</th></tr></thead><tbody>{appointments.map((item) => <tr key={item.id} className="border-b border-line/70"><td className="p-3">{new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short", timeZone: item.timezone }).format(new Date(item.startsAt))}<span className="block text-xs text-faint">{item.timezone}</span></td><td className="p-3">{item.fullName}<span className="block text-xs text-muted">{item.email}</span></td><td className="p-3">{item.status}</td><td className="p-3"><select aria-label={`Update status for appointment with ${item.fullName}`} value={item.status} onChange={async (event) => { await fetch("/api/appointments", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: item.id, status: event.target.value }) }); await loadAppointments(); }} className="rounded-lg border border-line bg-white px-2 py-1.5 text-xs"><option value="booked">Booked</option><option value="confirmed">Confirmed</option><option value="canceled">Canceled</option><option value="completed">Completed</option><option value="no_show">No show</option></select></td></tr>)}</tbody></table>{appointments.length === 0 ? <p className="p-8 text-center text-sm text-muted">No appointments have been booked.</p> : null}</div>
        </section>
      ) : null}

      {tab === "settings" ? (
        <section className="mt-6 max-w-2xl rounded-2xl border border-line bg-paper p-6 shadow-soft" aria-labelledby="admin-settings-title">
          <h2 id="admin-settings-title" className="text-xl font-semibold text-heading">Admin settings</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">{mustChangePassword ? "Set a new password to continue. The bootstrap password is one-time only." : "Change your admin password. Other active sessions will be invalidated."}</p>
          {passwordError ? <p role="alert" className="mt-3 text-sm text-clay">{passwordError}</p> : null}
          {passwordMessage ? <p role="status" className="mt-3 text-sm text-evergreen">{passwordMessage}</p> : null}
          <form className="mt-5 grid gap-4" onSubmit={changePassword}>
            <div><Label htmlFor="current-password">Current password</Label><Input id="current-password" type="password" autoComplete="current-password" required value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} /></div>
            <div><Label htmlFor="new-password">New password</Label><Input id="new-password" type="password" autoComplete="new-password" minLength={12} required value={newPassword} onChange={(e) => setNewPassword(e.target.value)} /><p className="mt-1 text-xs text-muted">At least 12 characters with uppercase, lowercase, a number and a symbol.</p></div>
            <div><Label htmlFor="confirm-password">Confirm new password</Label><Input id="confirm-password" type="password" autoComplete="new-password" minLength={12} required value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} /></div>
            <Button type="submit" disabled={changingPassword}>{changingPassword ? <Loader2 className="size-4 animate-spin" /> : "Update password"}</Button>
          </form>
          {!mustChangePassword ? <Button className="mt-4" variant="secondary" onClick={() => void logout()}>Sign out</Button> : null}
          {!mustChangePassword ? <div className="mt-8 border-t border-line pt-6">
            <h3 className="text-lg font-semibold text-heading">Transactional email · Resend</h3>
            <p className="mt-2 text-sm text-muted">Status: {emailStatus === null ? "Checking configuration…" : emailStatus.configured ? "Server credentials and sender are set (provider verification/delivery not confirmed)" : "Not configured"}. Set RESEND_API_KEY and RESEND_FROM_EMAIL in the server environment; no sender address is assumed.</p>
            {emailNotice ? <p role="status" className="mt-3 text-sm text-muted">{emailNotice}</p> : null}
            <form className="mt-4 flex flex-col gap-3 sm:flex-row" onSubmit={sendEmailTest}>
              <div className="min-w-0 flex-1"><Label htmlFor="email-test-to">Authorized test recipient</Label><Input id="email-test-to" type="email" autoComplete="email" required value={emailTestTo} onChange={(event) => setEmailTestTo(event.target.value)} /></div>
              <Button type="submit" className="self-end" disabled={emailTesting || !emailStatus?.configured}>{emailTesting ? <Loader2 className="size-4 animate-spin" /> : "Send test email"}</Button>
            </form>
            <div className="mt-5 flex items-center justify-between gap-3"><h4 className="text-sm font-semibold text-heading">Recent delivery records</h4><Button type="button" size="sm" variant="secondary" onClick={() => void loadEmailStatus()}>Refresh</Button></div>
            <p className="mt-1 text-xs text-muted">“Accepted” means Resend accepted the request, not that the recipient received it. A signed webhook updates delivery outcomes.</p>
            <ul className="mt-3 space-y-2">{emailNotifications.slice(0, 8).map((item) => <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-line p-3 text-xs"><span>{item.kind} · {item.recipient} · <strong>{item.status}</strong> · {item.attempts}/5 attempts{item.lastError ? ` · ${item.lastError}` : ""}</span>{item.status === "failed" && item.attempts < 5 ? <Button type="button" size="sm" variant="secondary" onClick={async () => { const response = await fetch("/api/admin/email", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "retry", id: item.id }) }); const result = await response.json().catch(() => ({})) as { error?: string }; setEmailNotice(response.ok ? "Retry accepted by Resend." : result.error ?? "Retry failed."); await loadEmailStatus(); }}>Retry</Button> : null}</li>)}</ul>
            <div className="mt-8 border-t border-line pt-6">
              <h3 className="text-lg font-semibold text-heading">Appointment availability</h3>
              <p className="mt-2 text-sm text-muted">Availability windows and blackout dates use this configured IANA business timezone; no default schedule is assumed.</p>
              <form data-kind="timezone" onSubmit={saveAppointmentSetting} className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end"><div className="flex-1"><Label htmlFor="business-timezone">Business timezone (IANA identifier)</Label><Input id="business-timezone" name="timezone" required maxLength={80} value={appointmentTimezone} onChange={(event) => setAppointmentTimezone(event.target.value)} placeholder="Enter the actual business timezone" /></div><Button type="submit" variant="secondary">Save timezone</Button></form>
              {scheduleNotice ? <p role="status" className="mt-3 text-sm text-muted">{scheduleNotice}</p> : null}
              <form data-kind="type" onSubmit={saveAppointmentSetting} className="mt-4 grid gap-3 sm:grid-cols-[1fr_10rem_auto] sm:items-end">
                <div><Label htmlFor="appointment-type-name">Appointment type</Label><Input id="appointment-type-name" name="name" required maxLength={100} placeholder="Introductory call" /></div>
                <div><Label htmlFor="appointment-type-duration">Duration (minutes)</Label><Input id="appointment-type-duration" name="durationMinutes" type="number" min="15" max="240" step="15" required /></div>
                <Button type="submit" variant="secondary">Add type</Button>
              </form>
              <form data-kind="window" onSubmit={saveAppointmentSetting} className="mt-4 grid gap-3 sm:grid-cols-4 sm:items-end">
                <div><Label htmlFor="availability-weekday">Weekday</Label><Select id="availability-weekday" name="weekday"><option value="1">Monday</option><option value="2">Tuesday</option><option value="3">Wednesday</option><option value="4">Thursday</option><option value="5">Friday</option><option value="6">Saturday</option><option value="0">Sunday</option></Select></div>
                <div><Label htmlFor="availability-start">Start minute (0–1440)</Label><Input id="availability-start" name="startMinute" type="number" min="0" max="1425" step="15" required placeholder="540" /></div>
                <div><Label htmlFor="availability-end">End minute</Label><Input id="availability-end" name="endMinute" type="number" min="15" max="1440" step="15" required placeholder="1020" /></div>
                <Button type="submit" variant="secondary">Add hours</Button>
              </form>
              <p className="mt-2 text-xs text-faint">Enter local minutes after midnight (for example 540 = 9:00 AM); add separate windows for breaks.</p>
              <h4 className="mt-5 text-sm font-semibold text-heading">Date overrides</h4>
              <form data-kind="blackout" onSubmit={saveAppointmentSetting} className="mt-3 grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end"><div><Label htmlFor="blackout-date">Blocked local date</Label><Input id="blackout-date" name="localDate" type="date" required /></div><div><Label htmlFor="blackout-reason">Reason (optional)</Label><Input id="blackout-reason" name="reason" maxLength={200} /></div><Button type="submit" variant="secondary">Block date</Button></form>
              <form data-kind="date_hours" onSubmit={saveAppointmentSetting} className="mt-3 grid gap-3 sm:grid-cols-4 sm:items-end"><div><Label htmlFor="override-date">Extra-hours date</Label><Input id="override-date" name="localDate" type="date" required /></div><div><Label htmlFor="override-start">Start minute</Label><Input id="override-start" name="startMinute" type="number" min="0" max="1425" step="15" required /></div><div><Label htmlFor="override-end">End minute</Label><Input id="override-end" name="endMinute" type="number" min="15" max="1440" step="15" required /></div><Button type="submit" variant="secondary">Set date hours</Button></form>
              <ul className="mt-3 space-y-2">{availabilityExceptions.map((item) => <li key={item.id} className="flex items-center justify-between gap-3 rounded-lg border border-line p-3 text-sm"><span>{item.localDate} · {item.kind === "blackout" ? `Blocked${item.reason ? `: ${item.reason}` : ""}` : `Hours ${item.startMinute}–${item.endMinute}`} · {item.active ? "active" : "disabled"}</span>{item.active ? <Button type="button" size="sm" variant="secondary" onClick={async () => { await fetch("/api/admin/appointments", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind: "exception", id: item.id }) }); await loadAppointments(); }}>Disable</Button> : null}</li>)}</ul>
              <h4 className="mt-5 text-sm font-semibold text-heading">Configured appointment types</h4><ul className="mt-2 space-y-2">{appointmentTypes.map((item) => <li key={item.id} className="flex items-center justify-between gap-3 rounded-lg border border-line p-3 text-sm"><span>{item.name} · {item.durationMinutes} min · {item.active ? "active" : "disabled"}</span>{item.active ? <Button type="button" size="sm" variant="secondary" onClick={async () => { await fetch("/api/admin/appointments", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind: "type", id: item.id }) }); await loadAppointments(); }}>Disable</Button> : null}</li>)}</ul>
              <h4 className="mt-5 text-sm font-semibold text-heading">Availability windows · business timezone</h4><ul className="mt-2 space-y-2">{availabilityWindows.map((item) => <li key={item.id} className="flex items-center justify-between gap-3 rounded-lg border border-line p-3 text-sm"><span>{["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"][item.weekday]} · {String(Math.floor(item.startMinute/60)).padStart(2,"0")}:{String(item.startMinute%60).padStart(2,"0")}–{String(Math.floor(item.endMinute/60)).padStart(2,"0")}:{String(item.endMinute%60).padStart(2,"0")} · {item.active ? "active" : "disabled"}</span>{item.active ? <Button type="button" size="sm" variant="secondary" onClick={async () => { await fetch("/api/admin/appointments", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind: "window", id: item.id }) }); await loadAppointments(); }}>Disable</Button> : null}</li>)}</ul>
            </div>
            <div className="mt-8 border-t border-line pt-6">
              <h3 className="text-lg font-semibold text-heading">AI receptionist</h3>
              <p className="mt-2 text-sm text-muted">DeepSeek server configuration: {assistantConfigured === null ? "checking…" : assistantConfigured ? "API key present (value hidden)" : "not configured"}. Configure DEEPSEEK_API_KEY on the server to enable the service assistant.</p>
              <Link href="/receptionist" className="mt-3 inline-flex text-sm font-semibold text-evergreen underline">Open receptionist preview</Link>
            </div>
          </div> : null}
        </section>
      ) : null}

      {/* ------------------------------------------------------------ */}
      {/* Overview                                                     */}
      {/* ------------------------------------------------------------ */}
      {tab === "overview" ? (
        <div className="mt-6 space-y-4">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                label: "Page views · 7 days",
                value: traffic ? traffic.views7d.toLocaleString() : "—",
                meta: traffic ? `${trend >= 0 ? "+" : ""}${trend}% vs prior week` : "loading",
                icon: Eye,
                positive: trend >= 0,
              },
              {
                label: "Page views · 30 days",
                value: traffic ? traffic.views30d.toLocaleString() : "—",
                meta: traffic ? `${traffic.uniquePaths} pages receiving traffic` : "loading",
                icon: BarChart3,
              },
              {
                label: "New enquiries · 7 days",
                value: traffic ? traffic.newLeads7d : "—",
                meta: `${leadTotal} total in the queue`,
                icon: Mail,
              },
              {
                label: "Estimated opportunity",
                value: pipeline > 0 ? `$${Math.round(pipeline).toLocaleString()}` : "—",
                meta: "From calculator submissions",
                icon: TrendingUp,
              },
            ].map((stat) => (
              <div key={stat.label} className="rounded-2xl border border-line bg-paper p-5">
                <div className="flex items-center justify-between">
                  <p className="text-[0.6rem] font-bold uppercase tracking-[0.12em] text-faint">{stat.label}</p>
                  <stat.icon className="size-3.5 text-heading/30" />
                </div>
                <p className="num mt-2 text-[1.6rem] font-semibold leading-none text-heading">{stat.value}</p>
                <p className={cn("mt-2 text-[0.7rem]", stat.positive === false ? "text-clay" : "text-faint")}>
                  {stat.meta}
                </p>
              </div>
            ))}
          </div>

          <div className="grid gap-4 lg:grid-cols-[1.5fr_1fr]">
            {/* traffic chart */}
            <div className="rounded-2xl border border-line bg-paper p-5">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-[0.92rem] font-semibold text-heading">Traffic · last 14 days</h2>
                  <p className="text-[0.72rem] text-faint">First-party, cookie-free page views</p>
                </div>
                <span className="rounded-full bg-mint/60 px-2.5 py-1 text-[0.62rem] font-bold uppercase tracking-[0.08em] text-pine">
                  Live
                </span>
              </div>
              {traffic?.series.length ? (
                <>
                  <div className="mt-5 flex h-40 items-end gap-1.5">
                    {traffic.series.map((point) => (
                      <div key={point.date} className="group relative flex flex-1 flex-col items-center justify-end">
                        <span className="absolute -top-6 hidden rounded bg-forest px-1.5 py-0.5 text-[0.58rem] font-semibold text-on-dark group-hover:block">
                          {point.views}
                        </span>
                        <div
                          className="w-full rounded-t-[3px] bg-gradient-to-t from-evergreen/70 to-emerald/50 transition-all group-hover:from-evergreen group-hover:to-emerald"
                          style={{ height: `${Math.max(6, (point.views / maxSeries) * 100)}%` }}
                        />
                        <span className="mt-1.5 text-[0.52rem] text-faint">{point.date.slice(8)}</span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 grid grid-cols-3 gap-3 border-t border-line pt-3 text-[0.72rem]">
                    <div>
                      <p className="text-faint">Mobile share</p>
                      <p className="num mt-0.5 font-semibold text-heading">{traffic.mobileShare}%</p>
                    </div>
                    <div>
                      <p className="text-faint">Top page</p>
                      <p className="mt-0.5 truncate font-semibold text-heading">{traffic.topPages[0]?.path ?? "/"}</p>
                    </div>
                    <div>
                      <p className="text-faint">Total enquiries</p>
                      <p className="num mt-0.5 font-semibold text-heading">{traffic.totalLeads}</p>
                    </div>
                  </div>
                </>
              ) : (
                <p className="mt-6 text-sm text-faint">Collecting traffic data…</p>
              )}
            </div>

            {/* top pages + sources */}
            <div className="space-y-4">
              <div className="rounded-2xl border border-line bg-paper p-5">
                <h2 className="text-[0.92rem] font-semibold text-heading">Top pages · 30 days</h2>
                <ul className="mt-3 space-y-2.5">
                  {(traffic?.topPages ?? []).slice(0, 5).map((page) => {
                    const max = Math.max(...(traffic?.topPages ?? [{ views: 1 }]).map((item) => item.views));
                    return (
                      <li key={page.path}>
                        <div className="flex items-center justify-between gap-2 text-[0.76rem]">
                          <span className="truncate text-heading/75">{page.path}</span>
                          <span className="num shrink-0 font-semibold text-heading">{page.views}</span>
                        </div>
                        <div className="mt-1 h-1 overflow-hidden rounded-full bg-sage">
                          <div className="h-full rounded-full bg-emerald/70" style={{ width: `${(page.views / max) * 100}%` }} />
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <div className="rounded-2xl border border-line bg-paper p-5">
                <h2 className="text-[0.92rem] font-semibold text-heading">Conversions · 30 days</h2>
                {traffic?.conversions?.length ? (
                  <ul className="mt-3 space-y-2">
                    {traffic.conversions.map((item) => (
                      <li key={item.name} className="flex items-center justify-between text-[0.78rem]">
                        <span className="capitalize text-heading/70">{item.name.replace(/_/g, " ")}</span>
                        <span className="num font-semibold text-heading">{item.count}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-2 text-[0.78rem] text-faint">
                    No conversion events recorded yet. CTA clicks, phone clicks and form submissions appear
                    here.
                  </p>
                )}
                {traffic?.leadsBySource?.length ? (
                  <p className="mt-4 border-t border-line pt-3 text-[0.72rem] text-faint">
                    Enquiries by source:{" "}
                    {traffic.leadsBySource.map((item) => `${item.source} (${item.count})`).join(", ")}
                  </p>
                ) : null}
              </div>

              <div className="rounded-2xl border border-line bg-paper p-5">
                <h2 className="text-[0.92rem] font-semibold text-heading">Devices & sources</h2>
                <div className="mt-3 flex gap-4">
                  {(traffic?.devices ?? []).map((device) => (
                    <div key={device.device} className="flex items-center gap-1.5 text-[0.76rem] text-heading/70">
                      {device.device === "mobile" ? (
                        <Smartphone className="size-3.5 text-evergreen" />
                      ) : device.device === "tablet" ? (
                        <Monitor className="size-3.5 text-evergreen" />
                      ) : (
                        <Monitor className="size-3.5 text-evergreen" />
                      )}
                      <span className="capitalize">{device.device}</span>
                      <span className="num font-semibold text-heading">{device.views}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-3 flex flex-wrap gap-1.5 border-t border-line pt-3">
                  {(traffic?.referrers ?? []).map((ref) => (
                    <span
                      key={ref.referrer}
                      className="inline-flex items-center gap-1 rounded-full bg-sage px-2 py-1 text-[0.66rem] text-pine"
                    >
                      <Globe2 className="size-2.5" /> {ref.referrer} · {ref.views}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* latest enquiries preview */}
          <div className="rounded-2xl border border-line bg-paper">
            <div className="flex items-center justify-between border-b border-line px-5 py-3">
              <h2 className="text-[0.92rem] font-semibold text-heading">Latest enquiries</h2>
              <button
                type="button"
                onClick={() => setTab("enquiries")}
                className="inline-flex items-center gap-1 text-[0.74rem] font-semibold text-evergreen"
              >
                View all <ArrowRight className="size-3" />
              </button>
            </div>
            <ul className="divide-y divide-line">
              {leads.slice(0, 3).map((lead) => (
                <li key={lead.id} className="flex flex-wrap items-center justify-between gap-2 px-5 py-3">
                  <div>
                    <p className="text-[0.84rem] font-semibold text-heading">{lead.fullName}</p>
                    <p className="text-[0.72rem] text-faint">
                      {lead.practiceName ?? "—"} · {lead.service ?? "General enquiry"}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="rounded-full bg-sage px-2 py-0.5 text-[0.6rem] font-bold uppercase tracking-[0.06em] text-pine">
                      {lead.status}
                    </span>
                    <span className="text-[0.68rem] text-faint">{formatDate(lead.createdAt)}</span>
                  </div>
                </li>
              ))}
              {!leads.length ? <li className="px-5 py-4 text-sm text-faint">No enquiries yet.</li> : null}
            </ul>
          </div>
        </div>
      ) : null}

      {/* ------------------------------------------------------------ */}
      {/* Enquiries                                                    */}
      {/* ------------------------------------------------------------ */}
      {tab === "enquiries" ? (
        <div className="mt-6 grid gap-4 lg:grid-cols-[1.4fr_1fr]">
          <div className="overflow-hidden rounded-2xl border border-line bg-paper">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3">
              <h2 className="text-[0.9rem] font-semibold text-heading">Enquiry queue</h2>
              <div className="relative">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-heading/30" />
                <input
                  value={query}
                  onChange={(event) => { setQuery(event.target.value); setLeadPage(1); }}
                  placeholder="Search name, practice…"
                  className="h-8 w-44 rounded-full border border-line bg-cream/60 pl-8 pr-3 text-[0.76rem] text-heading placeholder:text-faint focus:border-evergreen focus:outline-none"
                />
              </div>
            </div>
            <div className="max-h-[560px] overflow-y-auto overflow-x-auto">
              <table className="w-full min-w-[480px] border-collapse text-left">
                <thead className="sticky top-0 bg-paper">
                  <tr className="border-b border-line text-[0.6rem] font-bold uppercase tracking-[0.1em] text-faint">
                    <th className="px-4 py-2.5">Contact</th>
                    <th className="px-3 py-2.5">Source</th>
                    <th className="px-3 py-2.5">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredLeads.map((lead) => (
                    <tr
                      key={lead.id}
                      onClick={() => setActiveLead(lead)}
                      className={cn(
                        "cursor-pointer border-b border-line text-[0.8rem] transition-colors hover:bg-sage/40",
                        activeLead?.id === lead.id && "bg-mint/25",
                      )}
                    >
                      <td className="px-4 py-3">
                        <p className="font-semibold text-heading">{lead.fullName}</p>
                        <p className="truncate text-[0.7rem] text-faint">{lead.practiceName ?? lead.email}</p>
                        <p className="text-[0.64rem] text-faint">{formatDate(lead.createdAt)}</p>
                      </td>
                      <td className="px-3 py-3">
                        <span className="rounded-full bg-sage px-2 py-0.5 text-[0.6rem] font-semibold uppercase tracking-[0.06em] text-pine">
                          {lead.source}
                        </span>
                      </td>
                      <td className="px-3 py-3">
                        <select
                          value={lead.status}
                          onClick={(event) => event.stopPropagation()}
                          onChange={(event) => void updateStatus(lead.id, event.target.value)}
                          aria-label={`Status for ${lead.fullName}`}
                          className="rounded-lg border border-line bg-paper px-2 py-1 text-[0.7rem] font-medium text-heading focus:border-evergreen focus:outline-none"
                        >
                          {statuses.map((status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                  {!filteredLeads.length ? (
                    <tr>
                      <td colSpan={3} className="px-4 py-6 text-sm text-faint">
                        No enquiries match your search.
                      </td>
                    </tr>
                  ) : null}
                </tbody>
              </table>
            </div>
            <div className="flex items-center justify-between border-t border-line px-4 py-3 text-xs text-muted">
              <span>{leadTotal ? `${(leadPage - 1) * 50 + 1}–${Math.min(leadPage * 50, leadTotal)} of ${leadTotal}` : "No enquiries"}</span>
              <div className="flex gap-2">
                <Button variant="secondary" size="sm" disabled={leadPage <= 1 || loading} onClick={() => setLeadPage((page) => Math.max(1, page - 1))}>Previous</Button>
                <Button variant="secondary" size="sm" disabled={leadPage >= leadPages || loading} onClick={() => setLeadPage((page) => Math.min(leadPages, page + 1))}>Next</Button>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-line bg-paper p-5">
            <h2 className="text-[0.9rem] font-semibold text-heading">Enquiry detail</h2>
            {!activeLead ? (
              <p className="mt-2 text-[0.82rem] leading-relaxed text-faint">
                Select a row to see practice details, calculator inputs and the submitted message.
              </p>
            ) : (
              <div className="mt-3 space-y-3 text-[0.82rem]">
                <div>
                  <p className="font-semibold text-heading">{activeLead.fullName}</p>
                  <a href={`mailto:${activeLead.email}`} className="flex items-center gap-1.5 text-evergreen">
                    <Mail className="size-3" /> {activeLead.email}
                  </a>
                  {activeLead.phone ? (
                    <a href={`tel:${activeLead.phone}`} className="flex items-center gap-1.5 text-evergreen">
                      <Phone className="size-3" /> {activeLead.phone}
                    </a>
                  ) : null}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { label: "Practice", value: activeLead.practiceName },
                    { label: "Specialty", value: activeLead.specialty },
                    { label: "Service", value: activeLead.service },
                    { label: "Providers", value: activeLead.providers },
                    { label: "Current setup", value: activeLead.currentSetup },
                    { label: "Journey", value: activeLead.intent },
                    { label: "Claim volume", value: activeLead.monthlyClaims },
                    {
                      label: "Collections",
                      value: activeLead.monthlyCollections ? `$${Number(activeLead.monthlyCollections).toLocaleString()}` : null,
                    },
                    {
                      label: "Est. recovery",
                      value: activeLead.estimatedRecovery ? `$${Number(activeLead.estimatedRecovery).toLocaleString()}` : null,
                    },
                  ].map((item) => (
                    <div key={item.label} className="rounded-lg bg-cream/70 p-2.5">
                      <p className="text-[0.56rem] font-bold uppercase tracking-[0.08em] text-faint">{item.label}</p>
                      <p className="mt-0.5 font-medium text-heading">{item.value ?? "—"}</p>
                    </div>
                  ))}
                </div>
                {activeLead.message ? (
                  <div>
                    <p className="text-[0.6rem] font-bold uppercase tracking-[0.1em] text-faint">Message</p>
                    <p className="mt-1 whitespace-pre-line rounded-lg bg-cream/70 p-3 leading-relaxed text-muted">
                      {activeLead.message}
                    </p>
                  </div>
                ) : null}
                <div className="flex flex-wrap gap-2 border-t border-line pt-3">
                  <Button asChild size="sm">
                    <a href={`mailto:${activeLead.email}?subject=Your%20TruPaid%20revenue%20assessment`}>
                      Reply <ArrowUpRight className="size-3.5" />
                    </a>
                  </Button>
                  <Button size="sm" variant="secondary" onClick={() => void updateStatus(activeLead.id, "contacted")}>
                    <CheckCircle2 className="size-3.5" /> Mark contacted
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : null}

      {/* ------------------------------------------------------------ */}
      {/* Articles                                                     */}
      {/* ------------------------------------------------------------ */}
      {tab === "articles" ? (
        <div className="mt-6">
          {showEditor ? (
            <div className="rounded-2xl border border-line bg-paper p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-[1.05rem] font-semibold text-heading">
                    {editingId ? "Edit article" : "New article"}
                  </h2>
                  <p className="text-[0.76rem] text-faint">
                    Formatting: <code className="text-heading">## Heading</code>, <code className="text-heading">- bullet</code>,{" "}
                    <code className="text-heading">&gt; quote</code>, blank line for a new paragraph.
                  </p>
                </div>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    setShowEditor(false);
                    setEditingId(null);
                  }}
                >
                  <ArrowLeft className="size-3.5" /> Back to library
                </Button>
              </div>

              <div className="mt-5 grid gap-4 lg:grid-cols-[1.3fr_0.7fr]">
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="article-title">Title</Label>
                    <Input
                      id="article-title"
                      value={draft.title}
                      onChange={(event) => setDraft({ ...draft, title: event.target.value })}
                      placeholder="How to cut denials in 30 days"
                    />
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <Label htmlFor="article-category">Category</Label>
                      <Input
                        id="article-category"
                        value={draft.category}
                        onChange={(event) => setDraft({ ...draft, category: event.target.value })}
                      />
                    </div>
                    <div>
                      <Label htmlFor="article-author">Author</Label>
                      <Input
                        id="article-author"
                        value={draft.author}
                        onChange={(event) => setDraft({ ...draft, author: event.target.value })}
                      />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="article-excerpt">Summary (shown on cards)</Label>
                    <Textarea
                      id="article-excerpt"
                      value={draft.excerpt}
                      onChange={(event) => setDraft({ ...draft, excerpt: event.target.value })}
                      placeholder="One or two sentences that explain the value of the article."
                      className="min-h-20"
                    />
                  </div>
                  <div>
                    <Label htmlFor="article-content">Content</Label>
                    <Textarea
                      id="article-content"
                      value={draft.content}
                      onChange={(event) => setDraft({ ...draft, content: event.target.value })}
                      placeholder={"## Start with the data\nMost denials are preventable...\n\n- First point\n- Second point\n\n> A pull quote"}
                      className="min-h-[280px] font-mono text-[0.8rem] leading-relaxed"
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="rounded-xl border border-line bg-cream/50 p-4">
                    <Label htmlFor="article-image">Cover image URL</Label>
                    <Input
                      id="article-image"
                      value={draft.image}
                      onChange={(event) => setDraft({ ...draft, image: event.target.value })}
                      placeholder="/images/trupaid-hero-team.jpg"
                    />
                    <div className="mt-3 overflow-hidden rounded-lg border border-line bg-paper">
                      {draft.image ? (
                        <Photo src={draft.image} alt="Cover preview" className="h-28 w-full object-cover" />
                      ) : null}
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {["/images/trupaid-hero-team.jpg", "/images/trupaid-clinic.jpg", "/images/consultation.jpg", "/images/specialist.jpg"].map(
                        (option) => (
                          <button
                            key={option}
                            type="button"
                            onClick={() => setDraft({ ...draft, image: option })}
                            className="rounded-full border border-line bg-paper px-2 py-1 text-[0.6rem] font-medium text-heading/70 hover:border-evergreen/40"
                          >
                            {option.split("/").pop()}
                          </button>
                        ),
                      )}
                    </div>
                  </div>

                  <div className="rounded-xl border border-line bg-cream/50 p-4">
                    <Label htmlFor="article-status">Status</Label>
                    <Select
                      id="article-status"
                      value={draft.status}
                      onChange={(event) => setDraft({ ...draft, status: event.target.value })}
                    >
                      <option value="draft">Draft</option>
                      <option value="published">Published</option>
                      <option value="archived">Archived</option>
                    </Select>
                    <label className="mt-3 flex items-center gap-2 text-[0.78rem] text-heading/75">
                      <input
                        type="checkbox"
                        checked={draft.featured}
                        onChange={(event) => setDraft({ ...draft, featured: event.target.checked })}
                        className="size-3.5 accent-brand-blue"
                      />
                      Feature at the top of the blog
                    </label>
                  </div>

                  {notice ? (
                    <p className="rounded-lg bg-mint/50 px-3 py-2 text-[0.76rem] font-medium text-pine">{notice}</p>
                  ) : null}

                  <div className="flex flex-col gap-2">
                    <Button onClick={() => void saveArticle(true)} disabled={saving}>
                      {saving ? <Loader2 className="size-4 animate-spin" /> : <Check className="size-4" />}
                      Publish article
                    </Button>
                    <Button variant="secondary" onClick={() => void saveArticle(false)} disabled={saving}>
                      <FileText className="size-4" /> Save draft
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex gap-2 text-[0.72rem]">
                  <span className="rounded-full bg-mint/60 px-2.5 py-1 font-semibold text-pine">{published} published</span>
                  <span className="rounded-full bg-sage px-2.5 py-1 font-semibold text-pine">{drafts} drafts</span>
                </div>
                <Button size="sm" onClick={startNew}>
                  <Plus className="size-4" /> New article
                </Button>
              </div>

              <div className="overflow-hidden rounded-2xl border border-line bg-paper">
                <ul className="divide-y divide-line">
                  {articles.map((article) => (
                    <li key={article.id} className="flex flex-wrap items-center gap-3 p-3 sm:p-4">
                      <Photo
                        src={article.image}
                        alt=""
                        aria-hidden
                        className="h-14 w-20 shrink-0 rounded-lg object-cover"
                      />
                      <div className="min-w-[160px] flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={cn(
                              "rounded-full px-2 py-0.5 text-[0.58rem] font-bold uppercase tracking-[0.06em]",
                              article.status === "published" ? "bg-mint text-pine" : "bg-sand text-gold-ink",
                            )}
                          >
                            {article.status}
                          </span>
                          <span className="text-[0.6rem] font-semibold uppercase tracking-[0.08em] text-faint">
                            {article.category}
                          </span>
                          {article.featured ? (
                            <span className="rounded-full bg-gold/20 px-2 py-0.5 text-[0.56rem] font-bold uppercase tracking-[0.06em] text-gold-ink">
                              featured
                            </span>
                          ) : null}
                        </div>
                        <p className="mt-1 text-[0.88rem] font-semibold leading-snug text-heading">{article.title}</p>
                        <p className="text-[0.68rem] text-faint">
                          Updated {formatDate(article.updatedAt)} · {article.views} views
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {article.status === "published" ? (
                          <Link
                            href={`/blog/${article.slug}`}
                            className="grid size-8 place-items-center rounded-lg border border-line text-faint hover:border-evergreen/40 hover:text-evergreen"
                            aria-label="View live article"
                          >
                            <Eye className="size-3.5" />
                          </Link>
                        ) : null}
                        <button
                          type="button"
                          onClick={() => void togglePublish(article)}
                          className={cn(
                            "rounded-lg border px-2.5 py-1.5 text-[0.68rem] font-semibold",
                            article.status === "published"
                              ? "border-line text-faint hover:border-clay/40 hover:text-clay"
                              : "border-evergreen/30 text-evergreen hover:bg-evergreen hover:text-paper",
                          )}
                        >
                          {article.status === "published" ? "Unpublish" : "Publish"}
                        </button>
                        <button
                          type="button"
                          onClick={() => startEdit(article)}
                          className="grid size-8 place-items-center rounded-lg border border-line text-faint hover:border-evergreen/40 hover:text-evergreen"
                          aria-label="Edit article"
                        >
                          <Pencil className="size-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void deleteArticle(article)}
                          className="grid size-8 place-items-center rounded-lg border border-line text-faint hover:border-clay/40 hover:text-clay"
                          aria-label="Delete article"
                        >
                          <Trash2 className="size-3.5" />
                        </button>
                      </div>
                    </li>
                  ))}
                  {!articles.length ? (
                    <li className="p-6 text-sm text-faint">
                      No articles yet. Create your first one — it appears on the public blog as soon as you publish.
                    </li>
                  ) : null}
                </ul>
              </div>
            </div>
          )}
        </div>
      ) : null}

      <p className="mt-6 text-[0.68rem] leading-relaxed text-faint">
        Analytics are first-party and cookie-free: page path, device class and referrer host only. Article
        publish state, views and enquiries are stored in the SQLite database.
      </p>
    </div>
  );
}
