import { useEffect, useState, type FormEvent } from "react";
import { ArrowLeft, BookOpenCheck, CalendarDays, CheckCircle2, ClipboardList, GraduationCap, LogOut, ShieldCheck, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { BrandMark, NCPL_IMAGES } from "@/components/ncpl-public";
import { LearningHubPanel } from "@/components/learning-hub-panels";
import { adminSections, mentorSections, studentSections } from "@/lib/ncpl-data";
import type { LearningHubData } from "@/lib/learning-hub";
import type { AppRole } from "@/lib/server/postgres";

type Programme = { id: string; title: string; slug: string; category: string; domain: string; summary: string; duration: string; fee: number | string; topics: string[]; status?: string };
type Application = { id: string; programme_id: string; status: string; institution: string; degree: string; semester: string; academic_session: string; selected_topics: string[]; programmes?: { title: string; slug: string } };
type Activity = { id: string; activity_date: string; topic: string; title: string; work_performed: string; learning_outcomes: string; hours: number; status: string; mentor_feedback?: string; marks?: number; profiles?: { full_name: string } };
type User = { id: string; email: string; fullName: string; role: AppRole; isDemo?: boolean };

const sections = { student: studentSections, admin: adminSections, mentor: mentorSections };
const emptyHub: LearningHubData = { courses: [], schedule: [], resources: [], homework: [], attendance: [], payments: [], documentStatus: { acceptanceReady: false, certificateReady: false }, integrations: { microsoft: false, razorpayTest: false, razorpayLive: false } };
const apiMessage = async (response: Response) => {
  const data = await response.json().catch(() => ({})) as { error?: string };
  if (!response.ok) throw new Error(data.error ?? "The request could not be completed.");
  return data;
};

export function NcplWorkspace({ role, section }: { role: AppRole; section: string }) {
  const [user, setUser] = useState<User | null>(null);
  const [programmes, setProgrammes] = useState<Programme[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [hub, setHub] = useState<LearningHubData>(emptyHub);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(true);
  const [demoMode, setDemoMode] = useState(false);
  const navSections = sections[role];
  const active = navSections.find((item) => item.slug === section) ?? navSections[0]!;
  const welcomeName = user?.fullName.trim().split(/\s+/)[0] || "there";

  const reload = async (currentRole: AppRole) => {
    const [programmeData, applicationData, activityData, hubData] = await Promise.all([
      fetch("/api/programmes", { credentials: "same-origin" }).then(apiMessage),
      currentRole === "student" || currentRole === "admin" ? fetch("/api/applications", { credentials: "same-origin" }).then(apiMessage) : Promise.resolve([]),
      currentRole === "student" || currentRole === "mentor" || currentRole === "admin" ? fetch("/api/activities", { credentials: "same-origin" }).then(apiMessage) : Promise.resolve([]),
      fetch("/api/learning-hub", { credentials: "same-origin" }).then(apiMessage),
    ]);
    setProgrammes(programmeData as Programme[]);
    setApplications(applicationData as Application[]);
    setActivities(activityData as Activity[]);
    setHub(hubData as LearningHubData);
  };

  useEffect(() => {
    let cancelled = false;
    const start = async () => {
      try {
        const data = await fetch("/api/auth/session", { credentials: "same-origin" }).then(apiMessage) as { user: User | null };
        if (!data.user) {
          window.location.assign("/internship/login");
          return;
        }
        if (data.user.role !== role) {
          window.location.assign(`${data.user.role === "mentor" ? "/instructor" : `/${data.user.role}`}/${data.user.role === "student" ? "dashboard" : "overview"}`);
          return;
        }
        if (!cancelled) setDemoMode(data.user.isDemo === true);
        if (!cancelled) setUser(data.user);
        await reload(role);
      } catch (cause) {
        if (!cancelled) setError(cause instanceof Error ? cause.message : "Workspace could not load.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    void start();
    return () => { cancelled = true; };
  }, [role]);

  const signOut = async () => {
    await fetch("/api/auth/session", { method: "POST", credentials: "same-origin" });
    window.location.assign("/");
  };

  const onAction = async (action: () => Promise<string>) => {
    setError(""); setNotice("");
    try {
      setNotice(await action());
      await reload(role);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The request could not be completed.");
    }
  };

  const app = applications.filter((item) => item.status === "approved");
  const pending = applications.filter((item) => item.status === "submitted" || item.status === "under_review");

  return (
    <div className="min-h-screen bg-muted/40 text-foreground">
      <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur">
        <div className="mx-auto flex min-h-16 max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-6"><BrandMark /><span className="hidden h-8 border-l border-border sm:block" /><p className="hidden text-sm font-medium text-muted-foreground sm:block">{role === "student" ? "Student workspace" : role === "admin" ? "Administration" : "Instructor workspace"}</p></div>
          <div className="flex items-center gap-2"><span className="hidden text-sm text-muted-foreground md:block">{user?.fullName}</span><Button variant="outline" size="sm" onClick={signOut}><LogOut size={16} /> <span className="hidden sm:inline">Sign out</span></Button></div>
        </div>
      </header>
      <div className="mx-auto grid max-w-[1440px] lg:grid-cols-[245px_1fr]">
        <aside className="border-b border-border bg-background p-4 lg:min-h-[calc(100vh-4rem)] lg:border-b-0 lg:border-r lg:p-5">
          <div className="mb-5 flex items-center gap-3 rounded-xl bg-muted/70 p-3"><span className="grid size-9 place-items-center rounded-full bg-brand-blue/10 text-brand-blue"><ShieldCheck size={18} /></span><div className="min-w-0"><p className="truncate text-sm font-semibold">{user?.fullName ?? "NCPL member"}</p><p className="text-xs text-muted-foreground">{role === "mentor" ? "Instructor" : role} account</p></div></div>
          <nav aria-label="Workspace navigation" className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible">
            {navSections.map((item) => <a key={item.slug} href={`/${role === "mentor" ? "instructor" : role}/${item.slug}`} aria-current={item.slug === section ? "page" : undefined} className={`shrink-0 rounded-lg px-3 py-2 text-sm transition-colors ${item.slug === section ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}>{item.label}</a>)}
          </nav>
          <a href="/" className="mt-6 hidden items-center gap-2 text-xs text-muted-foreground hover:text-foreground lg:flex"><ArrowLeft size={14} /> Public website</a>
        </aside>
        <main className="min-w-0 px-4 py-7 sm:px-6 lg:px-9 lg:py-9">
          <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-xs font-bold uppercase tracking-[0.12em] text-brand-blue">{role === "student" ? "Your learning" : role === "mentor" ? "Learner support" : "Platform operations"}</p><h1 className="mt-2 text-3xl font-semibold tracking-tight">{active.label}</h1><p className="mt-2 text-sm text-muted-foreground">{role === "student" ? `Welcome, ${welcomeName}. Here is your internship workspace.` : role === "mentor" ? "Review assigned learners and support their progress." : "Manage programmes and review internship applications."}</p></div><div className="hidden items-center gap-3 sm:flex"><img src={role === "student" ? NCPL_IMAGES.learning : NCPL_IMAGES.office} alt="" className="h-16 w-28 rounded-xl object-cover shadow-md" /><span className="max-w-36 text-xs leading-5 text-muted-foreground">Private workspace<br />Role protected</span></div></div>
          {demoMode && <div role="status" className="mb-6 rounded-xl border border-brand-teal/25 bg-brand-teal/5 px-4 py-3 text-sm text-muted-foreground"><strong className="text-brand-blue">Local demo preview.</strong> Uploads and course edits remain in local memory; nothing changes in a production database.</div>}
          {loading && <div className="rounded-xl border border-border bg-card p-6 text-sm text-muted-foreground">Loading your workspace…</div>}
          {!loading && error && <div role="alert" className="mb-5 rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">{error}</div>}
          {notice && <div role="status" className="mb-5 rounded-lg border border-brand-teal/40 bg-brand-teal/10 p-4 text-sm text-accent-foreground">{notice}</div>}
          {!loading && !error && role === "student" && <LearningHubPanel role={role} section={active.slug} hub={hub} demoMode={demoMode} onRefresh={() => reload(role)} />}
          {!loading && !error && role === "student" && ["programmes", "activities"].includes(active.slug) && <StudentPanel section={active.slug} programmes={programmes} applications={applications} approved={app} activities={activities} onAction={onAction} demoMode={demoMode} />}
          {!loading && !error && role === "admin" && <AdminPanel section={active.slug} programmes={programmes} pending={pending} onAction={onAction} demoMode={demoMode} />}
          {!loading && !error && role === "mentor" && <MentorPanel section={active.slug} activities={activities} onAction={onAction} />}
          {!loading && !error && role === "admin" && <LearningHubPanel role={role} section={active.slug} hub={hub} demoMode={demoMode} onRefresh={() => reload(role)} />}
          {!loading && !error && role === "mentor" && <LearningHubPanel role={role} section={active.slug} hub={hub} demoMode={demoMode} onRefresh={() => reload(role)} />}
          <footer className="mt-12 border-t border-border pt-5 text-xs leading-5 text-muted-foreground">NCPL internship platform · role-based data access · any academic credit or institution-specific requirement remains subject to the institution’s approved rules.</footer>
        </main>
      </div>
    </div>
  );
}

function Metric({ label, value, detail, icon: Icon }: { label: string; value: string; detail: string; icon: typeof Users }) {
  return <article className="rounded-xl border border-border bg-card p-5 shadow-sm"><div className="flex items-center justify-between"><p className="text-sm text-muted-foreground">{label}</p><Icon size={18} className="text-brand-blue" /></div><p className="mt-4 text-3xl font-semibold">{value}</p><p className="mt-1 text-xs text-muted-foreground">{detail}</p></article>;
}

function StudentPanel({ section, programmes, applications, approved, activities, onAction, demoMode }: { section: string; programmes: Programme[]; applications: Application[]; approved: Application[]; activities: Activity[]; onAction: (action: () => Promise<string>) => Promise<void>; demoMode: boolean }) {
  const [selectedProgramme, setSelectedProgramme] = useState("");
  const selected = programmes.find((programme) => programme.id === selectedProgramme);
  const submitApplication = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); const form = new FormData(event.currentTarget);
    const result = await fetch("/api/applications", { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "same-origin", body: JSON.stringify({ programmeId: selectedProgramme, institution: form.get("institution"), degree: form.get("degree"), semester: form.get("semester"), academicSession: form.get("session"), topics: form.getAll("topic") }) }).then(apiMessage);
    return result ? "Application submitted. You can track its review status here." : "Application submitted.";
  };
  const submitActivity = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); const form = new FormData(event.currentTarget);
    await fetch("/api/activities", { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "same-origin", body: JSON.stringify({ programmeId: form.get("programmeId"), activityDate: form.get("date"), topic: form.get("topic"), title: form.get("title"), workPerformed: form.get("work"), learningOutcomes: form.get("outcomes"), hours: Number(form.get("hours")) }) }).then(apiMessage);
    return "Daily activity submitted for mentor review.";
  };
  const showOverview = section === "dashboard" || section === "programmes";
  return <div className="space-y-7">
    {showOverview && <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><Metric label="Active programmes" value={String(approved.length)} detail="Approved enrolments" icon={GraduationCap} /><Metric label="Applications" value={String(applications.length)} detail={`${applications.filter((x) => x.status === "submitted" || x.status === "under_review").length} awaiting review`} icon={ClipboardList} /><Metric label="Activity logs" value={String(activities.length)} detail="Submitted journal entries" icon={BookOpenCheck} /><Metric label="Upcoming sessions" value="—" detail="Session schedule will appear here" icon={CalendarDays} /></div>}
    {(section === "dashboard" || section === "programmes") && <section className="grid gap-5 xl:grid-cols-[1fr_1fr]"><div className="rounded-xl border border-border bg-card p-5 sm:p-6"><div className="flex items-start justify-between gap-4"><div><h2 className="text-lg font-semibold">Available internships</h2><p className="mt-1 text-sm text-muted-foreground">Choose a published programme to apply.</p></div><BookOpenCheck size={19} className="text-brand-teal" /></div><div className="mt-5 space-y-3">{programmes.length ? programmes.map((p) => <article key={p.id} className="rounded-lg border border-border p-4"><div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-semibold">{p.title}</h3><span className="rounded-full bg-muted px-2.5 py-1 text-xs">{p.duration}</span></div><p className="mt-2 text-sm leading-6 text-muted-foreground">{p.summary}</p><p className="mt-2 text-xs text-muted-foreground">{p.category} · {p.domain} · {Number(p.fee) === 0 ? "No fee listed" : `₹${p.fee}`}</p><div className="mt-3 flex flex-wrap gap-2">{p.topics.map((topic) => <span key={topic} className="rounded-full bg-brand-blue/5 px-2.5 py-1 text-xs text-brand-blue">{topic}</span>)}</div><Button size="sm" variant="outline" className="mt-4" onClick={() => setSelectedProgramme(p.id)}>Apply for this programme</Button></article>) : <p className="rounded-lg bg-muted p-4 text-sm text-muted-foreground">No published programmes are open yet.</p>}</div></div>
      <form onSubmit={(event) => void onAction(() => submitApplication(event))} className="space-y-4 rounded-xl border border-border bg-card p-5 sm:p-6"><div><h2 className="text-lg font-semibold">Application details</h2><p className="mt-1 text-sm text-muted-foreground">Your application is private and visible to authorised NCPL administrators.</p></div><div className="space-y-2"><Label htmlFor="apply-programme">Programme</Label><select id="apply-programme" required value={selectedProgramme} onChange={(event) => setSelectedProgramme(event.target.value)} className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm"><option value="">Select an internship</option>{programmes.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}</select></div>{selected && <fieldset className="space-y-2"><legend className="text-sm font-medium">Preferred topics</legend>{selected.topics.map((topic) => <label key={topic} className="flex items-center gap-2 text-sm"><input type="checkbox" name="topic" value={topic} required={selected.topics.indexOf(topic) === 0} />{topic}</label>)}</fieldset>}<div className="grid gap-3 sm:grid-cols-2"><Field label="College / university" name="institution" required /><Field label="Degree / course" name="degree" required /><Field label="Semester" name="semester" required /><Field label="Academic session" name="session" placeholder="2026–27" required /></div><Button type="submit" disabled={!selectedProgramme || demoMode}>Submit application</Button></form></section>}
    {(section === "dashboard" || section === "programmes") && <RecordTable title="My applications" empty="You have not applied to a programme yet." headers={["Programme", "Institution", "Session", "Status"]} rows={applications.map((item) => [item.programmes?.title ?? "Internship programme", item.institution, item.academic_session, item.status.replaceAll("_", " ")])} />}
    {(section === "dashboard" || section === "activities") && <section className="grid gap-5 xl:grid-cols-2"><div className="rounded-xl border border-border bg-card p-5 sm:p-6"><div><h2 className="text-lg font-semibold">Daily activity log</h2><p className="mt-1 text-sm text-muted-foreground">Record your work, learning and time spent for an approved programme.</p></div>{approved.length ? <form onSubmit={(event) => void onAction(() => submitActivity(event))} className="mt-5 space-y-4"><div className="space-y-2"><Label htmlFor="activity-programme">Approved programme</Label><select id="activity-programme" name="programmeId" required className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm">{approved.map((item) => <option key={item.id} value={item.programme_id}>{item.programmes?.title ?? "Approved internship"}</option>)}</select></div><div className="grid gap-3 sm:grid-cols-2"><Field label="Activity date" name="date" type="date" required /><Field label="Hours spent" name="hours" type="number" min="0.5" max="16" step="0.5" required /></div><Field label="Topic" name="topic" required /><Field label="Activity title" name="title" required /><TextField label="Work performed" name="work" minLength={20} required /><TextField label="Learning outcomes" name="outcomes" minLength={10} required /><Button type="submit" disabled={demoMode}>Submit activity</Button></form> : <p className="mt-5 rounded-lg bg-muted p-4 text-sm leading-6 text-muted-foreground">Daily activity submission becomes available when an administrator approves your internship application.</p>}</div><div className="rounded-xl border border-border bg-card p-5 sm:p-6"><h2 className="text-lg font-semibold">Activity history</h2><p className="mt-1 text-sm text-muted-foreground">Entries and mentor feedback for your approved work.</p><div className="mt-5 space-y-3">{activities.length ? activities.map((item) => <article key={item.id} className="rounded-lg border border-border p-4"><div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-medium">{item.title}</h3><Status value={item.status} /></div><p className="mt-1 text-xs text-muted-foreground">{item.activity_date} · {item.topic} · {item.hours} h</p>{item.mentor_feedback && <p className="mt-3 border-l-2 border-brand-teal pl-3 text-sm">{item.mentor_feedback}</p>}</article>) : <p className="rounded-lg bg-muted p-4 text-sm text-muted-foreground">No activity entries yet.</p>}</div></div></section>}
  </div>;
}

function AdminPanel({ section, programmes, pending, onAction, demoMode }: { section: string; programmes: Programme[]; pending: Application[]; onAction: (action: () => Promise<string>) => Promise<void>; demoMode: boolean }) {
  const [showForm, setShowForm] = useState(section === "programmes");
  const submitProgramme = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); const form = new FormData(event.currentTarget); const title = String(form.get("title"));
    await fetch("/api/programmes", { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "same-origin", body: JSON.stringify({ title, slug: String(form.get("slug")), category: String(form.get("category")), domain: String(form.get("domain")), summary: String(form.get("summary")), duration: String(form.get("duration")), durationDays: Number(form.get("durationDays")), fee: Number(form.get("fee")), topics: String(form.get("topics")).split(",").map((x) => x.trim()).filter(Boolean), status: form.get("status") }) }).then(apiMessage);
    const status = form.get("status") === "published" ? "published" : "draft";
    setShowForm(false); return `${title} was saved as a ${status} programme.`;
  };
  const decide = async (id: string, status: string) => { await fetch("/api/applications", { method: "PATCH", headers: { "Content-Type": "application/json" }, credentials: "same-origin", body: JSON.stringify({ id, status }) }).then(apiMessage); return `Application marked ${status.replaceAll("_", " ")}.`; };
  return <div className="space-y-7">
    {(section === "overview" || section === "applications" || section === "programmes") && <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><Metric label="Published programmes" value={String(programmes.filter((p) => p.status === "published").length)} detail="Visible in the public catalogue" icon={BookOpenCheck} /><Metric label="Applications to review" value={String(pending.length)} detail="Submitted or under review" icon={ClipboardList} /><Metric label="Total programmes" value={String(programmes.length)} detail="Draft and published" icon={GraduationCap} /><Metric label="Role access" value="Active" detail="Server checked for every action" icon={ShieldCheck} /></div>}
    {(section === "overview" || section === "programmes") && <section className="rounded-xl border border-border bg-card p-5 sm:p-6"><div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="text-lg font-semibold">Programme catalogue</h2><p className="mt-1 text-sm text-muted-foreground">Draft programmes remain private until published.</p></div><Button variant="outline" onClick={() => setShowForm(!showForm)}>{showForm ? "Close form" : "Create programme"}</Button></div>{showForm && <form onSubmit={(event) => void onAction(() => submitProgramme(event))} className="mt-5 grid gap-4 rounded-lg bg-muted/50 p-4 sm:grid-cols-2"><Field label="Programme title" name="title" required /><Field label="URL name" name="slug" placeholder="accounting-practicum" pattern="[a-z0-9]+(-[a-z0-9]+)*" required /><Field label="Category" name="category" required /><Field label="Domain" name="domain" required /><Field label="Duration" name="duration" placeholder="4 weeks" required /><Field label="Internship days" name="durationDays" type="number" min="1" max="365" step="1" placeholder="40" required /><Field label="Fee (INR)" name="fee" type="number" min="0" max="1000000" step="1" required /><div className="space-y-2 sm:col-span-2"><Label htmlFor="programme-summary">Programme summary</Label><textarea id="programme-summary" name="summary" required minLength={10} maxLength={2000} rows={3} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm" /></div><Field label="Topics (comma separated)" name="topics" placeholder="Accounting, GST, MIS" required /><div className="space-y-2"><Label htmlFor="programme-status">Publish status</Label><select id="programme-status" name="status" className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm"><option value="draft">Save as draft</option><option value="published">Publish now</option></select></div><Button type="submit" className="sm:col-span-2">Save programme</Button></form>}<div className="mt-5"><RecordTable title="" empty="No programme records yet." headers={["Programme", "Category / domain", "Duration", "Fee", "Status"]} rows={programmes.map((p) => [p.title, `${p.category} · ${p.domain}`, p.duration, Number(p.fee) === 0 ? "No fee" : `₹${p.fee}`, p.status ?? "Published"])} /></div></section>}
    {(section === "overview" || section === "applications") && <section className="rounded-xl border border-border bg-card p-5 sm:p-6"><h2 className="text-lg font-semibold">Application review</h2><p className="mt-1 text-sm text-muted-foreground">Approving an application enables the student activity log.</p><div className="mt-5 space-y-3">{pending.length ? pending.map((item) => <article key={item.id} className="flex flex-col gap-4 rounded-lg border border-border p-4 sm:flex-row sm:items-center sm:justify-between"><div><h3 className="font-medium">{item.programmes?.title ?? "Internship programme"}</h3><p className="mt-1 text-sm text-muted-foreground">{item.institution} · {item.degree} · {item.semester} · {item.academic_session}</p><p className="mt-1 text-xs text-muted-foreground">Topics: {item.selected_topics.join(", ")}</p><Status value={item.status} /></div><div className="flex gap-2"><Button size="sm" disabled={demoMode} onClick={() => void onAction(() => decide(item.id, "approved"))}>Approve</Button><Button size="sm" disabled={demoMode} variant="outline" onClick={() => void onAction(() => decide(item.id, "rejected"))}>Reject</Button></div></article>) : <p className="rounded-lg bg-muted p-4 text-sm text-muted-foreground">No applications waiting for review.</p>}</div></section>}
  </div>;
}

function MentorPanel({ section, activities, onAction }: { section: string; activities: Activity[]; onAction: (action: () => Promise<string>) => Promise<void> }) {
  const [scores, setScores] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<Record<string, string>>({});
  const queue = activities.filter((item) => item.status === "submitted" || item.status === "under_review");
  const review = async (activity: Activity, status: "approved" | "revision_required") => {
    if (!scores[activity.id]) throw new Error("Enter an activity score before saving this review.");
    await fetch("/api/activities", { method: "PATCH", headers: { "Content-Type": "application/json" }, credentials: "same-origin", body: JSON.stringify({ id: activity.id, status, marks: Number(scores[activity.id] ?? 0), feedback: feedback[activity.id] ?? "" }) }).then(apiMessage);
    return status === "approved" ? "Activity approved and scored." : "Revision requested with your feedback.";
  };
  return <div className="space-y-7">{(section === "overview" || section === "reviews" || section === "students") && <div className="grid gap-4 sm:grid-cols-3"><Metric label="Awaiting review" value={String(queue.length)} detail="Submitted daily activity logs" icon={ClipboardList} /><Metric label="Reviewed entries" value={String(activities.length - queue.length)} detail="Feedback recorded in the workspace" icon={CheckCircle2} /><Metric label="Assigned learners" value={String(new Set(activities.map((item) => item.profiles?.full_name).filter(Boolean)).size)} detail="Across your assigned programmes" icon={Users} /></div>}
    {(section === "overview" || section === "reviews" || section === "students" || section === "progress") && <section className="rounded-xl border border-border bg-card p-5 sm:p-6"><h2 className="text-lg font-semibold">Activity review queue</h2><p className="mt-1 text-sm text-muted-foreground">Only assigned programme activity is available to this mentor account.</p><div className="mt-5 space-y-4">{queue.length ? queue.map((item) => <article key={item.id} className="rounded-lg border border-border p-4"><div className="flex flex-wrap items-center justify-between gap-2"><div><h3 className="font-semibold">{item.title}</h3><p className="mt-1 text-xs text-muted-foreground">{item.profiles?.full_name ?? "Student"} · {item.activity_date} · {item.topic} · {item.hours} hours</p></div><Status value={item.status} /></div><p className="mt-4 text-sm leading-6">{item.work_performed}</p><p className="mt-3 text-sm text-muted-foreground"><strong>Learning outcomes:</strong> {item.learning_outcomes}</p><div className="mt-4 grid gap-3 sm:grid-cols-[130px_1fr]"><div className="space-y-1"><Label htmlFor={`score-${item.id}`}>Score / 50</Label><Input id={`score-${item.id}`} type="number" min="0" max="50" step="0.5" required value={scores[item.id] ?? ""} onChange={(e) => setScores((old) => ({ ...old, [item.id]: e.target.value }))} /></div><div className="space-y-1"><Label htmlFor={`feedback-${item.id}`}>Feedback</Label><Input id={`feedback-${item.id}`} value={feedback[item.id] ?? ""} onChange={(e) => setFeedback((old) => ({ ...old, [item.id]: e.target.value }))} /></div></div><div className="mt-4 flex flex-wrap gap-2"><Button size="sm" onClick={() => void onAction(() => review(item, "approved"))}>Approve activity</Button><Button size="sm" variant="outline" onClick={() => void onAction(() => review(item, "revision_required"))}>Request revision</Button></div></article>) : <p className="rounded-lg bg-muted p-4 text-sm text-muted-foreground">Your review queue is clear.</p>}</div></section>}
  </div>;
}

function Field({ label, name, type = "text", required = false, placeholder, min, max, step, pattern }: { label: string; name: string; type?: string; required?: boolean; placeholder?: string; min?: string | number; max?: string | number; step?: string | number; pattern?: string }) {
  const id = `field-${name}`;
  return <div className="space-y-2"><Label htmlFor={id}>{label}</Label><Input id={id} name={name} type={type} required={required} placeholder={placeholder} min={min} max={max} step={step} pattern={pattern} /></div>;
}

function TextField({ label, name, minLength, required }: { label: string; name: string; minLength?: number; required?: boolean }) {
  return <div className="space-y-2"><Label htmlFor={`field-${name}`}>{label}</Label><textarea id={`field-${name}`} name={name} minLength={minLength} maxLength={5000} required={required} rows={3} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm" /></div>;
}

function Status({ value }: { value: string }) {
  const positive = value === "approved" || value === "published";
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium capitalize ${positive ? "bg-brand-teal/15 text-accent-foreground" : "bg-muted text-muted-foreground"}`}>{value.replaceAll("_", " ")}</span>;
}

function RecordTable({ title, empty, headers, rows }: { title: string; empty: string; headers: string[]; rows: string[][] }) {
  return <section className="rounded-xl border border-border bg-card p-5 sm:p-6">{title && <h2 className="text-lg font-semibold">{title}</h2>}{rows.length ? <div className="mt-4 overflow-x-auto"><table className="w-full min-w-[600px] border-collapse text-left text-sm"><thead><tr>{headers.map((header) => <th key={header} className="border-b border-border px-3 py-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{header}</th>)}</tr></thead><tbody>{rows.map((row, i) => <tr key={`${i}-${row[0]}`} className="hover:bg-muted/40">{row.map((cell, j) => <td key={j} className="border-b border-border/70 px-3 py-3 capitalize">{cell}</td>)}</tr>)}</tbody></table></div> : <p className="mt-4 rounded-lg bg-muted p-4 text-sm text-muted-foreground">{empty}</p>}</section>;
}
