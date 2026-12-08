import { useEffect, useState, type FormEvent } from "react";
import { ArrowLeft, ArrowRight, GraduationCap, ShieldCheck } from "lucide-react";
import { createFileRoute, Link } from "@tanstack/react-router";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { BrandMark, NCPL_IMAGES } from "@/components/ncpl-public";
import { getPageMeta } from "@/lib/ncpl-data";

type LoginAs = "student" | "instructor" | "admin";

export const Route = createFileRoute("/internship/login")({
  validateSearch: (search: Record<string, unknown>) => ({
    mode: search.mode === "register" ? "register" as const : undefined,
    as: search.as === "instructor" || search.as === "admin" ? search.as : undefined,
  }),
  component: InternshipLoginPage,
  head: () => ({ meta: getPageMeta("Internship Login", "Student, instructor and administrator sign-in for the NCPL internship portal.") }),
});

function InternshipLoginPage() {
  const search = Route.useSearch();
  const [loginAs, setLoginAs] = useState<LoginAs>(search.as ?? "student");
  const [creating, setCreating] = useState(search.mode === "register" && !search.as);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setLoginAs(search.as ?? "student");
    setCreating(search.mode === "register" && !search.as);
  }, [search.as, search.mode]);

  const chooseRole = (role: LoginAs) => {
    setLoginAs(role);
    setCreating(false);
    setMessage("");
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage("");
    setBusy(true);
    const form = new FormData(event.currentTarget);
    const payload = creating
      ? { fullName: String(form.get("name") ?? ""), email: String(form.get("email") ?? ""), password: String(form.get("password") ?? "") }
      : { email: String(form.get("email") ?? ""), password: String(form.get("password") ?? "") };
    try {
      const response = await fetch(creating ? "/api/auth/signup" : "/api/auth/login", {
        method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload),
      });
      const result = await response.json().catch(() => ({})) as { error?: string; confirmationRequired?: boolean };
      if (!response.ok) throw new Error(result.error ?? "Sign-in could not be completed.");
      if (creating && result.confirmationRequired) {
        setMessage("Account created. Check your email for the confirmation link, then sign in.");
        setCreating(false);
        return;
      }
      const session = await fetch("/api/auth/session", { credentials: "same-origin" }).then(async (res) => {
        const body = await res.json() as { user?: { role?: "student" | "admin" | "mentor" | "instructor" } };
        if (!res.ok || !body.user?.role) throw new Error("Your profile is still being set up. Please retry in a moment.");
        return body.user;
      });
      const isExpectedRole = loginAs === "student"
        ? session.role === "student"
        : loginAs === "admin" ? session.role === "admin" : session.role === "mentor" || session.role === "instructor";
      if (!isExpectedRole) {
        await fetch("/api/auth/session", { method: "POST", credentials: "same-origin" });
        throw new Error(`This account is not registered as ${loginAs === "instructor" ? "an instructor" : `a ${loginAs}`} account. Choose the matching sign-in option.`);
      }
      const path = session.role === "student" ? "/student/dashboard" : session.role === "admin" ? "/admin/overview" : "/instructor/overview";
      window.location.assign(path);
    } catch (cause) {
      setMessage(cause instanceof Error ? cause.message : "Sign-in could not be completed.");
    } finally {
      setBusy(false);
    }
  };

  const titles: Record<LoginAs, string> = { student: "Login as student", instructor: "Login as instructor", admin: "Login as admin" };

  return (
    <main className="grid min-h-screen bg-background lg:grid-cols-[1.05fr_0.95fr]">
      <section className="relative hidden min-h-screen flex-col justify-between overflow-hidden bg-brand-navy p-10 text-primary-foreground lg:flex xl:p-14">
        <img src={NCPL_IMAGES.learning} alt="" className="absolute inset-0 size-full object-cover opacity-20" />
        <div className="absolute inset-0 bg-linear-to-br from-brand-navy/90 via-brand-navy/80 to-brand-blue/75" />
        <div className="relative z-10"><BrandMark /></div>
        <div className="relative z-10 max-w-xl"><span className="grid size-12 place-items-center rounded-xl bg-primary-foreground/10"><GraduationCap size={24} /></span><p className="mt-7 text-xs font-bold uppercase tracking-[0.12em] text-primary-foreground/70">NCPL internship platform</p><h1 className="mt-3 text-4xl font-semibold leading-tight">Learn, practise and grow—together.</h1><p className="mt-5 text-base leading-7 text-primary-foreground/80">Course resources, live class schedules, assignments and progress in one workspace.</p></div>
        <p className="relative z-10 text-xs text-primary-foreground/70">Secure sign-in · Role-based workspace</p>
      </section>

      <section className="flex items-center justify-center px-4 py-10 sm:px-8">
        <div className="w-full max-w-md">
          <div className="mb-10 flex items-center justify-between"><BrandMark /><Button asChild variant="ghost" size="sm"><Link to="/"><ArrowLeft /> Back to NCPL</Link></Button></div>
          <p className="text-xs font-bold uppercase tracking-[0.12em] text-brand-blue">NCPL internship portal</p>
          <h2 className="mt-3 text-3xl font-semibold text-foreground">{creating ? "Create your student account" : titles[loginAs]}</h2>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">{creating ? "Register to apply for an NCPL course or internship." : "Sign in with the email and password for your NCPL account."}</p>

          {!creating && <div className="mt-7 space-y-2">
            <Button type="button" className="w-full justify-start" variant={loginAs === "student" ? "default" : "outline"} onClick={() => chooseRole("student")}>Login as student</Button>
            <Button type="button" className="w-full justify-start" variant={loginAs === "instructor" ? "default" : "outline"} onClick={() => chooseRole("instructor")}>Login as Instructor</Button>
          </div>}

          <form onSubmit={handleSubmit} className="mt-7 space-y-5">
            {creating && <div className="space-y-2"><Label htmlFor="student-name">Full name</Label><Input id="student-name" name="name" autoComplete="name" minLength={2} maxLength={100} required placeholder="Your full name" /></div>}
            <div className="space-y-2"><Label htmlFor="student-email">Email address</Label><Input id="student-email" name="email" type="email" autoComplete="email" maxLength={254} required placeholder="you@example.com" /></div>
            <div className="space-y-2"><Label htmlFor="student-password">Password</Label><Input id="student-password" name="password" type="password" autoComplete={creating ? "new-password" : "current-password"} minLength={creating ? 10 : 8} maxLength={128} required placeholder={creating ? "At least 10 characters" : "Your password"} /></div>
            <Button type="submit" className="w-full" disabled={busy}>{busy ? "Please wait…" : creating ? "Create student account" : "Sign in"}<ArrowRight aria-hidden="true" /></Button>
            {message && <p role="status" className="border-l-2 border-brand-teal pl-3 text-sm leading-6 text-muted-foreground">{message}</p>}
          </form>

          {loginAs === "student" && <button type="button" className="mt-5 text-sm font-medium text-primary hover:underline" onClick={() => { setMessage(""); setCreating((value) => !value); }}>{creating ? "Already registered? Sign in" : "New to NCPL? Create a student account"}</button>}

          {import.meta.env.DEV && <aside className="mt-7 rounded-xl border border-brand-teal/30 bg-brand-teal/5 p-4">
            <p className="text-xs font-bold uppercase tracking-[0.12em] text-brand-blue">Local demo accounts</p>
            <div className="mt-3 grid gap-3 text-xs sm:grid-cols-3">
              <div><p className="font-semibold text-foreground">Student</p><p className="mt-1 text-muted-foreground">student@ncpl.demo</p><p className="text-muted-foreground">NCPLStudent2026!</p></div>
              <div><p className="font-semibold text-foreground">Instructor</p><p className="mt-1 text-muted-foreground">instructor@ncpl.demo</p><p className="text-muted-foreground">NCPLInstructor2026!</p></div>
              <div><p className="font-semibold text-foreground">Admin</p><p className="mt-1 text-muted-foreground">admin@ncpl.demo</p><p className="text-muted-foreground">NCPLAdmin2026!</p></div>
            </div>
            <p className="mt-3 text-[11px] leading-4 text-muted-foreground">Demo logins work only in local development.</p>
          </aside>}

          <div className="mt-7 flex items-end justify-between gap-4 border-t border-border pt-5"><div className="flex gap-3"><ShieldCheck size={18} className="mt-0.5 shrink-0 text-brand-teal" /><p className="text-xs leading-5 text-muted-foreground">Students register here. Instructor and admin accounts are provided by NCPL administrators.</p></div><Link to="/internship/login" search={{ as: "admin" }} onClick={() => chooseRole("admin")} className="shrink-0 self-end text-xs text-muted-foreground hover:text-foreground hover:underline">Login as admin</Link></div>
        </div>
      </section>
    </main>
  );
}
