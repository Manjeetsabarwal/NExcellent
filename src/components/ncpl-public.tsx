import { useState, type FormEvent, type ReactNode } from "react";
import { ArrowRight, ArrowUpRight, ChevronDown, Menu, X } from "lucide-react";
import { Link } from "@tanstack/react-router";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import type { ProgrammeInfo, ServiceInfo } from "@/lib/ncpl-data";

const navigation = [
  { label: "About NCPL", to: "/about" as const },
  { label: "Resources", to: "/resources" as const },
  { label: "Internship programmes", to: "/internships" as const },
];

const businessServiceGroups = [
  { title: "Business setup & registrations", links: [{ label: "Entity setup support", slug: "business-setup-registration" }, { label: "Licences & registrations", slug: "business-licences-registrations" }, { label: "Intellectual property coordination", slug: "trademark-coordination" }] },
  { title: "Finance & taxation", links: [{ label: "Accounting & bookkeeping", slug: "accounting-bookkeeping" }, { label: "GST & taxation", slug: "gst-taxation" }, { label: "Financial reporting & MIS", slug: "financial-reporting-mis" }] },
  { title: "Compliance & operations", links: [{ label: "ROC & corporate compliance", slug: "roc-compliance" }, { label: "Payroll & HR services", slug: "payroll-hr" }, { label: "Business consultancy", slug: "business-consultancy" }] },
];

function BusinessServicesMenu() {
  return <details className="group relative">
    <summary className="flex cursor-pointer list-none items-center gap-1 py-2 text-sm font-semibold text-brand-navy hover:text-brand-blue">Business services <ChevronDown size={14} className="transition-transform group-open:rotate-180" /></summary>
    <div className="absolute left-0 top-full z-50 mt-3 grid w-[min(760px,calc(100vw-2rem))] gap-5 rounded-xl border border-border bg-card p-5 shadow-xl md:grid-cols-3">
      {businessServiceGroups.map((group) => <div key={group.title}><h2 className="border-b border-border pb-2 text-xs font-bold uppercase tracking-wide text-brand-teal">{group.title}</h2><div className="mt-2 grid">{group.links.map((item) => <Link key={item.slug} to="/services/$slug" params={{ slug: item.slug }} className="rounded-md px-2 py-2.5 text-sm text-muted-foreground hover:bg-muted hover:text-brand-navy">{item.label}</Link>)}</div></div>)}
      <Link to="/services" className="md:col-span-3 flex items-center gap-2 border-t border-border pt-3 text-sm font-semibold text-brand-blue hover:text-brand-navy">Browse all business services <ArrowRight size={15} /></Link>
    </div>
  </details>;
}

export const NCPL_IMAGES = {
  team: "https://images.unsplash.com/photo-1576267423445-b2e0074d68a4?auto=format&fit=crop&w=1400&q=85",
  office: "https://images.unsplash.com/photo-1553877522-43269d4ea984?auto=format&fit=crop&w=1400&q=85",
  learning: "https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=1400&q=85",
  meeting: "https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=1400&q=85",
  desk: "https://images.unsplash.com/photo-1542744173-8e7e53415bb0?auto=format&fit=crop&w=1400&q=85",
  documents: "https://images.unsplash.com/photo-1450101499163-c8848c66ca85?auto=format&fit=crop&w=1400&q=85",
};

export function BrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <Link to="/" className="group inline-flex min-w-0 items-center" aria-label="NExcellent Consultancy home">
      {compact ? (
        <span className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-md bg-white shadow-sm">
          <img src="/nexcellent-icon.png" alt="NExcellent" className="size-full object-contain" />
        </span>
      ) : (
        <span className="flex h-11 w-[174px] shrink-0 items-center rounded-lg bg-white px-1.5 shadow-sm sm:w-[205px]">
          <img src="/nexcellent-logo.png" alt="NExcellent Consultancy Private Limited" className="h-full w-full object-contain" />
        </span>
      )}
    </Link>
  );
}

export function PublicHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background px-3 sm:px-5">
      <div className="relative mx-auto flex min-h-20 max-w-7xl items-center justify-between gap-3 px-1 sm:px-2">
        <BrandMark />
        <nav aria-label="Main navigation" className="hidden items-center gap-5 lg:flex">
          <BusinessServicesMenu />
          {navigation.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => setMenuOpen(false)}
              className={`py-2 font-medium transition-colors hover:text-foreground ${item.to === "/internships" ? "text-xs text-muted-foreground/80" : "text-sm text-muted-foreground"}`}
              activeProps={{ className: "text-primary" }}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-3 sm:flex">
          <Button asChild size="sm" variant="ghost" className="text-muted-foreground"><Link to="/internship/login">Portal sign in</Link></Button>
          <Button asChild size="sm" className="rounded-md bg-brand-navy px-4 text-white hover:bg-brand-blue"><Link to="/contact">Discuss a requirement <ArrowUpRight aria-hidden="true" /></Link></Button>
        </div>
        <div className="flex items-center gap-1 lg:hidden"><Button size="icon" variant="ghost" aria-label={menuOpen ? "Close navigation" : "Open navigation"} aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)}>{menuOpen ? <X /> : <Menu />}</Button></div>
        {menuOpen && <nav aria-label="Mobile navigation" className="absolute left-0 right-0 top-full flex flex-col gap-1 border border-border bg-background p-4 shadow-lg lg:hidden">
          <Link to="/services" onClick={() => setMenuOpen(false)} className="rounded-lg px-3 py-2.5 text-sm font-semibold text-brand-navy hover:bg-muted">Business services</Link>
          {navigation.map((item) => <Link key={item.to} to={item.to} onClick={() => setMenuOpen(false)} className={`rounded-lg px-3 py-2.5 font-medium text-muted-foreground hover:bg-muted hover:text-foreground ${item.to === "/internships" ? "mt-2 border-t border-border pt-4 text-xs" : "text-sm"}`}>{item.label}</Link>)}
          <div className="mt-2 grid grid-cols-2 gap-2 border-t border-border pt-3">
            <Button asChild variant="outline"><Link to="/internship/login" onClick={() => setMenuOpen(false)}>Portal sign in</Link></Button>
            <Button asChild className="rounded-md bg-brand-navy text-white hover:bg-brand-blue"><Link to="/contact" onClick={() => setMenuOpen(false)}>Discuss a requirement <ArrowUpRight aria-hidden="true" /></Link></Button>
          </div>
        </nav>}
      </div>
    </header>
  );
}

export function PublicFooter() {
  return (
    <footer className="border-t border-border bg-card">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr_1.2fr] lg:px-8">
        <div className="space-y-4">
          <BrandMark />
          <p className="max-w-xs text-sm leading-6 text-muted-foreground">
            Business consultancy, accounting, tax coordination and operational support. Internship programmes are a complementary learning offering.
          </p>
        </div>
        <div>
          <h2 className="text-sm font-semibold text-foreground">Explore</h2>
          <div className="mt-4 grid gap-3 text-sm text-muted-foreground">
            <Link to="/about" className="hover:text-foreground">About NCPL</Link>
            <Link to="/services" className="hover:text-foreground">Consultancy services</Link>
            <Link to="/internships" className="hover:text-foreground">Internship programmes</Link>
            <Link to="/contact" className="hover:text-foreground">Discuss a business requirement</Link>
          </div>
        </div>
        <div>
          <h2 className="text-sm font-semibold text-foreground">Helpful links</h2>
          <div className="mt-4 grid gap-3 text-sm text-muted-foreground">
            <Link to="/resources" className="hover:text-foreground">Resources</Link>
            <Link to="/faqs" className="hover:text-foreground">Frequently asked questions</Link>
            <Link to="/verify-certificate" className="hover:text-foreground">Certificate lookup</Link>
            <Link to="/internship/login" className="hover:text-foreground">Internship login</Link>
          </div>
        </div>
        <div>
          <h2 className="text-sm font-semibold text-foreground">Contact details</h2>
          <div className="mt-4 grid gap-3 text-sm text-muted-foreground">
            <p>Email: to be confirmed</p>
            <p>Telephone: to be confirmed</p>
            <p>Office address: to be confirmed</p>
            <p className="text-xs">Social profile links will be added when confirmed.</p>
          </div>
        </div>
      </div>
      <div className="border-t border-border">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-4 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <span>© 2026 NExcellent Consultancy Private Limited</span>
          <span>Programme listings are published by NCPL administrators · contact and service details must be confirmed before launch</span>
        </div>
      </div>
    </footer>
  );
}

export function PublicLayout({ children }: { children: ReactNode }) {
  return <><PublicHeader /><main>{children}</main><PublicFooter /></>;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
}) {
  return (
    <div className={`${align === "center" ? "mx-auto text-center" : ""} max-w-2xl`}>
      {eyebrow && <p className="mb-3 text-xs font-bold uppercase tracking-[0.12em] text-brand-blue">{eyebrow}</p>}
      <h2 className="text-3xl font-semibold leading-tight text-foreground sm:text-4xl">{title}</h2>
      {description && <p className="mt-4 text-base leading-7 text-muted-foreground">{description}</p>}
    </div>
  );
}

export function PageIntro({ eyebrow, title, description, children, image = NCPL_IMAGES.team, imageAlt = "NCPL business and learning in practice" }: { eyebrow: string; title: string; description: string; children?: ReactNode; image?: string; imageAlt?: string }) {
  return (
    <section className="page-intro border-b border-border bg-linear-to-br from-card via-background to-accent/35">
      <div className="mx-auto grid max-w-7xl items-center gap-9 px-4 pb-12 pt-28 sm:px-6 sm:pb-16 lg:grid-cols-[1fr_0.85fr] lg:gap-14 lg:px-8 lg:pb-20 lg:pt-36">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-blue">{eyebrow}</p>
          <h1 className="mt-4 max-w-4xl text-4xl font-semibold leading-[1.08] tracking-tight text-foreground sm:text-5xl lg:text-6xl">{title}</h1>
          <p className="mt-5 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">{description}</p>
          {children && <div className="mt-7 flex flex-wrap gap-3">{children}</div>}
        </div>
        <div className="relative">
          <img src={image} alt={imageAlt} className="aspect-[1.38] w-full rounded-xl border border-border/60 object-cover shadow-xl shadow-brand-navy/10" loading="lazy" />
          <div className="absolute -bottom-4 left-4 right-4 flex items-center justify-between gap-4 rounded-xl border border-white/20 bg-slate-950/65 px-4 py-3 text-white shadow-lg backdrop-blur-xl sm:left-7 sm:right-7 sm:px-5">
            <span className="text-xs font-medium tracking-wide text-white/80">NCPL · BUSINESS CONSULTANCY</span>
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand-teal text-white"><ArrowUpRight size={16} /></span>
          </div>
        </div>
      </div>
    </section>
  );
}

export function ServiceCard({ service }: { service: ServiceInfo }) {
  return (
    <article className="flex h-full flex-col border border-border bg-card p-5 shadow-sm transition-shadow hover:shadow-md sm:p-6">
      <span className="mb-5 grid size-11 place-items-center rounded-md bg-brand-blue/10 text-brand-blue">
        <span className="text-sm font-bold">{service.title.slice(0, 2).toUpperCase()}</span>
      </span>
      <h3 className="text-lg font-semibold text-foreground">{service.title}</h3>
      <p className="mt-3 flex-1 text-sm leading-6 text-muted-foreground">{service.shortDescription}</p>
      <Link to="/services/$slug" params={{ slug: service.slug }} className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline">
        Explore service <ArrowRight size={16} aria-hidden="true" />
      </Link>
    </article>
  );
}

export function ProgrammeCard({ programme }: { programme: ProgrammeInfo }) {
  return (
    <article className="flex h-full flex-col border border-border bg-card p-5 shadow-sm sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <Badge variant="outline" className="border-brand-teal/50 text-accent-foreground">{programme.category}</Badge>
        <span className="shrink-0 text-xs font-medium text-muted-foreground">{programme.duration}</span>
      </div>
      <p className="mt-5 text-xs font-semibold uppercase tracking-[0.1em] text-brand-blue">{programme.domain}</p>
      <h3 className="mt-2 text-xl font-semibold text-foreground">{programme.title}</h3>
      <p className="mt-3 flex-1 text-sm leading-6 text-muted-foreground">{programme.summary}</p>
      <Link to="/internships/$slug" params={{ slug: programme.slug }} className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline">
        Programme details <ArrowRight size={16} aria-hidden="true" />
      </Link>
    </article>
  );
}

export function PreviewForm({ kind = "enquiry" }: { kind?: "enquiry" | "application" }) {
  const [submitted, setSubmitted] = useState(false);
  const isApplication = kind === "application";
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor={`${kind}-name`}>Full name</Label>
          <Input id={`${kind}-name`} name="name" autoComplete="name" required placeholder="Your name" />
        </div>
        <div className="space-y-2">
          <Label htmlFor={`${kind}-email`}>Email address</Label>
          <Input id={`${kind}-email`} name="email" type="email" autoComplete="email" required placeholder="you@example.com" />
        </div>
      </div>
      {isApplication && (
        <div className="space-y-2">
          <Label htmlFor="application-institution">Institution or current study</Label>
          <Input id="application-institution" name="institution" required placeholder="Institution / course" />
        </div>
      )}
      <div className="space-y-2">
        <Label htmlFor={`${kind}-message`}>{isApplication ? "What would you like to learn?" : "How can we help?"}</Label>
        <textarea id={`${kind}-message`} name="message" required rows={4} className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring" placeholder={isApplication ? "Share your learning interests" : "Tell us a little about your needs"} />
      </div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <Button type="submit">{isApplication ? "Check application preview" : "Check enquiry preview"}<ArrowRight aria-hidden="true" /></Button>
        <p className="text-xs text-muted-foreground">Preview only. Information is not sent or saved.</p>
      </div>
      {submitted && <p role="status" className="border-l-2 border-brand-teal pl-3 text-sm text-accent-foreground">The form passed browser validation. No information was sent or saved.</p>}
    </form>
  );
}

export function ActionLink({ to, children, variant = "default" }: { to: "/services" | "/internships" | "/contact" | "/internship/login" | "/verify-certificate"; children: ReactNode; variant?: "default" | "outline" | "secondary" }) {
  return <Button asChild variant={variant}><Link to={to}>{children}<ArrowRight aria-hidden="true" /></Link></Button>;
}
