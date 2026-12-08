import { ArrowRight, Building2, Compass, GraduationCap, ShieldCheck } from "lucide-react";
import { createFileRoute, Link } from "@tanstack/react-router";

import { Button } from "@/components/ui/button";
import { NCPL_IMAGES, PageIntro, PublicLayout, SectionHeading } from "@/components/ncpl-public";
import { getPageMeta } from "@/lib/ncpl-data";

export const Route = createFileRoute("/about")({
  component: AboutPage,
  head: () => ({ meta: getPageMeta("About NCPL", "Learn about NExcellent Consultancy Private Limited and its corporate services and professional learning focus.") }),
});

function AboutPage() {
  return (
    <PublicLayout>
      <PageIntro eyebrow="About NExcellent Consultancy" title="Business consultancy with a clear, practical way of working." description="NExcellent Consultancy Private Limited centres its work on helping businesses organise finance, compliance and operations. Structured internship programmes are a complementary part of NCPL’s work." image={NCPL_IMAGES.meeting} imageAlt="Colleagues collaborating around a table" />
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-18 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr]">
          <SectionHeading eyebrow="Our focus" title="Clarity in the work. Care in the experience." description="NCPL’s primary work is business consultancy: helping organisations bring accounting records, tax information, corporate tasks and operating processes into clearer shape. A smaller learning programme gives students a structured way to practise business skills." />
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              { icon: Building2, title: "Corporate consultancy", text: "Accounting, tax coordination, corporate compliance, payroll, business processes and reporting." },
              { icon: GraduationCap, title: "Complementary learning", text: "A smaller offering of internship and skill-based programmes grounded in practice and reflection." },
              { icon: Compass, title: "Clear boundaries", text: "Engagement scope, institutional requirements and professional responsibilities are confirmed, not assumed." },
              { icon: ShieldCheck, title: "Honest expectations", text: "No unsupported credential, affiliation, placement or outcome claims." },
            ].map(({ icon: Icon, title, text }) => <article key={title} className="border border-border bg-card p-5"><Icon size={21} className="text-brand-blue" aria-hidden="true" /><h2 className="mt-4 text-base font-semibold text-foreground">{title}</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">{text}</p></article>)}
          </div>
        </div>
      </section>
      <section className="border-y border-border bg-card">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-18 lg:px-8">
          <SectionHeading eyebrow="How we work" title="A thoughtful path from conversation to next step" description="Every engagement begins with understanding the need, confirming the scope and making responsibilities visible." />
          <div className="mt-9 grid gap-4 md:grid-cols-3">
            {["Understand the context", "Agree the scope", "Review and improve"].map((title, index) => <article key={title} className="border border-border p-5"><span className="text-sm font-bold text-brand-blue">0{index + 1}</span><h3 className="mt-4 text-lg font-semibold text-foreground">{title}</h3><p className="mt-2 text-sm leading-6 text-muted-foreground">{["Listen to your priorities and review the information available.", "Set out deliverables, timelines, responsibilities and open questions.", "Share the agreed output and identify practical next actions."][index]}</p></article>)}
          </div>
        </div>
      </section>
      <section className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-14 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
        <div><h2 className="text-2xl font-semibold text-foreground">Looking for a clear starting point?</h2><p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">Share a little context and the right conversation can begin.</p></div>
        <Button asChild><Link to="/contact">Talk with NCPL <ArrowRight aria-hidden="true" /></Link></Button>
      </section>
    </PublicLayout>
  );
}
