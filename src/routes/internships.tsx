import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";

import { Button } from "@/components/ui/button";
import { NCPL_IMAGES, PageIntro, PublicLayout, SectionHeading } from "@/components/ncpl-public";
import { getPageMeta } from "@/lib/ncpl-data";

export const Route = createFileRoute("/internships")({
  component: InternshipsPage,
  head: () => ({ meta: getPageMeta("Internship Programmes", "Explore NCPL university internship structures and skill-based learning programmes with clear duration, eligibility and outcomes.") }),
});

function InternshipsPage() {
  const [programmes, setProgrammes] = useState<Array<{ id: string; title: string; slug: string; category: string; domain: string; summary: string; duration: string; fee: number; topics: string[] }>>([]);
  const [loading, setLoading] = useState(true);
  const [catalogueError, setCatalogueError] = useState(false);
  useEffect(() => {
    let active = true;
    fetch("/api/programmes")
      .then(async (response) => {
        if (!response.ok) throw new Error("Catalogue unavailable");
        return response.json();
      })
      .then((items: typeof programmes) => { if (active) setProgrammes(items); })
      .catch(() => { if (active) setCatalogueError(true); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);
  return (
    <PublicLayout>
      <PageIntro eyebrow="Internships & programmes" title="Practical learning, with clear expectations." description="Explore two distinct paths: a structured university internship experience and focused skill-based programmes. Each programme outline explains what it covers and who it may suit." image={NCPL_IMAGES.learning} imageAlt="Students attending a shared learning session" />
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-18 lg:px-8">
        <div className="grid gap-4 md:grid-cols-2">
          <article className="border border-border bg-card p-6"><p className="text-xs font-bold uppercase tracking-[0.12em] text-brand-blue">University internships</p><h2 className="mt-3 text-2xl font-semibold text-foreground">Structure for applied work exposure</h2><p className="mt-3 text-sm leading-6 text-muted-foreground">A guided pathway for students to connect academic ideas with supervised business-process exercises. University approval, credit and affiliation are not implied.</p></article>
          <article className="border border-border bg-card p-6"><p className="text-xs font-bold uppercase tracking-[0.12em] text-brand-teal">Skill-based internships</p><h2 className="mt-3 text-2xl font-semibold text-foreground">Focused practice in a chosen domain</h2><p className="mt-3 text-sm leading-6 text-muted-foreground">Shorter learning experiences in accounting, GST documentation, reporting and business operations, using sample exercises and mentor feedback.</p></article>
        </div>
      </section>
      <section className="border-y border-border bg-card">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-18 lg:px-8">
          <SectionHeading eyebrow="Programme catalogue" title="Choose a pathway that fits your next step" description="Durations and entry criteria are programme outlines for this preview; final details would be confirmed before enrolment." />
          {loading ? <p className="mt-8 rounded-lg bg-muted p-5 text-sm text-muted-foreground">Loading current programmes…</p> : catalogueError ? <p role="status" className="mt-8 rounded-lg border border-border bg-card p-5 text-sm text-muted-foreground">The live catalogue is temporarily unavailable. Please try again later.</p> : programmes.length ? <div className="mt-9 grid gap-4 md:grid-cols-2">{programmes.map((programme) => <article key={programme.id} className="flex h-full flex-col border border-border bg-background p-5 sm:p-6"><div className="flex items-start justify-between gap-3"><span className="rounded-full border border-brand-teal/50 px-3 py-1 text-xs font-medium text-accent-foreground">{programme.category}</span><span className="shrink-0 text-xs font-medium text-muted-foreground">{programme.duration}</span></div><p className="mt-5 text-xs font-semibold uppercase tracking-[0.1em] text-brand-blue">{programme.domain}</p><h3 className="mt-2 text-xl font-semibold text-foreground">{programme.title}</h3><p className="mt-3 flex-1 text-sm leading-6 text-muted-foreground">{programme.summary}</p><p className="mt-3 text-xs text-muted-foreground">{programme.fee === 0 ? "No fee listed" : `Fee: ₹${programme.fee}`}</p><div className="mt-3 flex flex-wrap gap-2">{programme.topics.map((topic) => <span key={topic} className="rounded-full bg-brand-blue/5 px-2.5 py-1 text-xs text-brand-blue">{topic}</span>)}</div><Button asChild className="mt-5"><Link to="/internship/login">Apply to this programme</Link></Button></article>)}</div> : <div className="mt-8 rounded-lg border border-dashed border-border bg-background p-6"><h3 className="font-semibold">No published programmes are open yet</h3><p className="mt-2 text-sm text-muted-foreground">Please check back later or contact NCPL to discuss upcoming internship cohorts.</p><Button asChild variant="outline" className="mt-4"><Link to="/contact">Contact NCPL</Link></Button></div>}
        </div>
      </section>
      <section className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-12 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
        <div><h2 className="text-2xl font-semibold text-foreground">Not sure which programme to choose?</h2><p className="mt-2 text-sm text-muted-foreground">Share your learning goals and ask about a suitable structure.</p></div>
        <Button asChild><Link to="/contact">Ask about programmes</Link></Button>
      </section>
    </PublicLayout>
  );
}
