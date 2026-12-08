import { ArrowRight, ArrowUpRight, BriefcaseBusiness, Building2, FileCheck2, Landmark, Workflow } from "lucide-react";
import { createFileRoute, Link } from "@tanstack/react-router";

import { Button } from "@/components/ui/button";
import { NCPL_IMAGES, PublicLayout, SectionHeading, ServiceCard } from "@/components/ncpl-public";
import { getPageMeta } from "@/lib/ncpl-data";

export const Route = createFileRoute("/")({
  component: HomePage,
  head: () => ({ meta: getPageMeta("Business Consultancy, Accounting & Compliance", "NExcellent Consultancy supports businesses with accounting, tax coordination, corporate compliance and operational consulting, with internship programmes as a complementary offering.") }),
});

const serviceFamilies = [
  {
    title: "Start and structure a business",
    description: "Get organised around your proposed entity, registrations, licences and foundational business records.",
    links: [
      { label: "Business setup & registration", slug: "business-setup-registration" },
      { label: "Licences & registrations", slug: "business-licences-registrations" },
      { label: "Trademark coordination", slug: "trademark-coordination" },
    ],
  },
  {
    title: "Keep finance and tax in order",
    description: "Build steadier routines for source records, reconciliations, recurring tax information and management reporting.",
    links: [
      { label: "Accounting & bookkeeping", slug: "accounting-bookkeeping" },
      { label: "GST & taxation", slug: "gst-taxation" },
      { label: "Financial reporting & MIS", slug: "financial-reporting-mis" },
    ],
  },
  {
    title: "Coordinate compliance and operations",
    description: "Make recurring obligations, people administration and improvement work easier to track across the team.",
    links: [
      { label: "ROC & corporate compliance", slug: "roc-compliance" },
      { label: "Payroll & HR operations", slug: "payroll-hr" },
      { label: "Business consultancy", slug: "business-consultancy" },
    ],
  },
];

function HomePage() {
  return (
    <PublicLayout>
      <section className="relative overflow-hidden bg-[#f5f4ef]">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_10%_10%,rgba(195,145,82,0.13),transparent_32%),linear-gradient(115deg,#f5f4ef_0%,#f5f4ef_58%,#e9eef0_100%)]" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 py-14 sm:px-8 sm:py-16 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:px-10 lg:py-20">
          <div>
            <p className="mb-5 border-l-[3px] border-brand-teal pl-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-blue">NExcellent Consultancy Private Limited</p>
            <h1 className="max-w-3xl text-[clamp(2.8rem,6vw,5.4rem)] font-semibold leading-[1.03] tracking-[-0.045em] text-brand-navy">Business consultancy for work that has to be done right.</h1>
            <p className="mt-6 max-w-2xl text-base leading-8 text-muted-foreground sm:text-lg">From accounting records and tax coordination to corporate compliance and operational support, NCPL helps businesses organise the detail behind confident decisions.</p>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-muted-foreground">Start with your requirement. We’ll help clarify the work, information needed, responsibilities and the right next conversation.</p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button asChild size="lg" className="rounded-md bg-brand-navy px-6 text-white shadow-md shadow-brand-navy/15 hover:bg-brand-blue"><Link to="/services">Explore business services <ArrowRight aria-hidden="true" /></Link></Button>
              <Button asChild size="lg" variant="outline" className="rounded-md border-brand-navy/25 bg-white/70 text-brand-navy hover:bg-white"><Link to="/contact">Discuss a requirement <ArrowUpRight aria-hidden="true" /></Link></Button>
            </div>
            <p className="mt-7 text-xs leading-5 text-muted-foreground">Engagement scope and any specialist or statutory responsibilities are confirmed before work begins.</p>
          </div>
          <div className="relative mx-auto w-full max-w-xl">
            <div className="absolute -inset-3 rounded-2xl bg-brand-teal/10 blur-xl" />
            <div className="relative overflow-hidden rounded-xl border border-brand-navy/10 bg-white p-2 shadow-xl shadow-brand-navy/10">
              <img src={NCPL_IMAGES.office} alt="Business team reviewing an operating plan together" className="aspect-[1.12] w-full rounded-lg object-cover" fetchPriority="high" />
              <div className="absolute inset-x-2 bottom-2 rounded-b-lg bg-linear-to-t from-brand-navy/95 via-brand-navy/75 to-transparent px-5 pb-5 pt-16 text-white sm:px-7 sm:pb-7">
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-white/70">Consultancy for businesses</p>
                <p className="mt-2 max-w-sm text-xl font-semibold sm:text-2xl">Clear records. Clear responsibilities. A clearer way forward.</p>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-3">
              {[["Accounts", NCPL_IMAGES.documents], ["Compliance", NCPL_IMAGES.desk], ["Operations", NCPL_IMAGES.meeting]].map(([label, image]) => <div key={label} className="overflow-hidden rounded-md border border-brand-navy/10 bg-white"><img src={image} alt="" className="h-16 w-full object-cover" loading="lazy" /><p className="px-2 py-2 text-center text-[10px] font-semibold uppercase tracking-wide text-brand-navy">{label}</p></div>)}
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-border bg-brand-navy text-white">
        <div className="mx-auto grid max-w-7xl gap-6 px-5 py-8 sm:grid-cols-2 sm:px-8 lg:grid-cols-4 lg:px-10">
          {[
            { icon: FileCheck2, title: "Defined scope", text: "Understand the work and the information needed." },
            { icon: Workflow, title: "Coordinated process", text: "Make owners, dependencies and next steps visible." },
            { icon: Building2, title: "Business-first support", text: "Focus on the operating needs behind the request." },
            { icon: Landmark, title: "Professional boundaries", text: "Confirm specialist and statutory roles up front." },
          ].map(({ icon: Icon, title, text }) => <article key={title} className="flex gap-3 border-l-2 border-brand-teal pl-4"><Icon size={19} className="mt-0.5 shrink-0 text-brand-teal" /><div><h2 className="text-sm font-semibold">{title}</h2><p className="mt-1 text-xs leading-5 text-white/75">{text}</p></div></article>)}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20 lg:px-10">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <SectionHeading eyebrow="Business services" title="Support across the work of running a business" description="Explore a practical set of service areas, from setting up business records to coordinating tax, compliance and management information. The right scope depends on your organisation and is discussed individually." />
          <Button asChild variant="outline" className="shrink-0"><Link to="/services">View all services <ArrowRight aria-hidden="true" /></Link></Button>
        </div>
        <div className="mt-10 grid gap-4 lg:grid-cols-3">
          {serviceFamilies.map((family) => <article key={family.title} className="flex h-full flex-col border border-border bg-card p-5 shadow-sm sm:p-6">
            <span className="mb-5 grid size-11 place-items-center rounded-md bg-brand-blue/10 text-brand-blue"><BriefcaseBusiness size={20} /></span>
            <h3 className="text-lg font-semibold text-foreground">{family.title}</h3>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">{family.description}</p>
            <div className="mt-5 border-t border-border pt-2">{family.links.map((item) => <Link key={item.slug} to="/services/$slug" params={{ slug: item.slug }} className="flex items-center justify-between gap-3 border-b border-border/70 py-3 text-sm font-medium text-brand-blue hover:text-brand-navy"><span>{item.label}</span><ArrowRight size={15} /></Link>)}</div>
          </article>)}
        </div>
      </section>

      <section className="border-y border-border bg-card">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20 lg:px-10">
          <SectionHeading eyebrow="How we work" title="A clear path from first conversation to handover" description="A good engagement is organised around your requirement. We align on the scope, timing and responsibilities before coordinating the agreed work." />
          <div className="mt-10 grid gap-0 md:grid-cols-4">
            {[
              { n: "01", title: "Tell us what you need", text: "Share the business context, what you are trying to complete and any deadlines or constraints." },
              { n: "02", title: "Clarify the scope", text: "Agree the requested outputs, required documents, review owners and any specialist involvement." },
              { n: "03", title: "Coordinate the work", text: "Organise the agreed records, actions and handoffs, with open items made visible as they arise." },
              { n: "04", title: "Review next steps", text: "Close with a status summary and a practical view of what is complete and what remains." },
            ].map((item) => <article key={item.n} className="border-t border-border py-5 md:border-l md:border-t-0 md:pl-5 md:pr-5 md:first:border-l-0 md:first:pl-0"><span className="text-xs font-bold tracking-[0.16em] text-brand-teal">{item.n}</span><h3 className="mt-3 text-base font-semibold text-foreground">{item.title}</h3><p className="mt-2 text-sm leading-6 text-muted-foreground">{item.text}</p></article>)}
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-10 px-5 py-16 sm:px-8 md:grid-cols-[0.9fr_1.1fr] lg:px-10 lg:py-20">
        <div><p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-teal">Who we support</p><h2 className="mt-3 text-3xl font-semibold leading-tight text-foreground sm:text-4xl">Business needs change as an organisation grows.</h2><p className="mt-5 text-base leading-7 text-muted-foreground">NCPL’s consultancy work is centred on businesses that need structure across records, recurring obligations and day-to-day operations. We begin by understanding the context and shaping a suitable scope, rather than assuming every organisation needs the same service.</p></div>
        <div className="grid gap-4 sm:grid-cols-2"><article className="border border-border bg-card p-5"><h3 className="font-semibold">Founders and new ventures</h3><p className="mt-2 text-sm leading-6 text-muted-foreground">Organise early business information, registration requirements and foundational finance and compliance routines.</p></article><article className="border border-border bg-card p-5"><h3 className="font-semibold">Growing businesses</h3><p className="mt-2 text-sm leading-6 text-muted-foreground">Bring bookkeeping, payroll inputs, tax records and management reporting into a more consistent operating rhythm.</p></article><article className="border border-border bg-card p-5 sm:col-span-2"><h3 className="font-semibold">Established teams</h3><p className="mt-2 text-sm leading-6 text-muted-foreground">Coordinate recurring documentation and open actions across finance, compliance and people operations, with clear review responsibilities.</p></article></div>
      </section>

      <section className="border-y border-border bg-[#efeee8]">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-5 py-10 sm:px-8 md:flex-row md:items-center md:justify-between lg:px-10">
          <div><p className="text-[10px] font-bold uppercase tracking-[0.16em] text-brand-teal">A complementary programme</p><h2 className="mt-2 text-xl font-semibold text-brand-navy">NCPL also offers structured internship programmes.</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">Practical learning is one part of NCPL’s wider work. Explore focused programmes in business operations, accounting and related subjects.</p></div>
          <Button asChild variant="outline" className="shrink-0 border-brand-navy/25 bg-white text-brand-navy hover:bg-white/80"><Link to="/internships">Explore internship programmes <ArrowRight aria-hidden="true" /></Link></Button>
        </div>
      </section>

      <section className="bg-brand-navy text-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-5 py-12 sm:px-8 md:flex-row md:items-center md:justify-between lg:px-10">
          <div><p className="text-[10px] font-bold uppercase tracking-[0.16em] text-brand-teal">Start with a conversation</p><h2 className="mt-2 text-2xl font-semibold">Tell us what your business needs to organise.</h2><p className="mt-2 text-sm leading-6 text-white/75">Share the requirement and we can discuss the right scope and next steps.</p></div>
          <Button asChild className="shrink-0 bg-white text-brand-navy hover:bg-white/90"><Link to="/contact">Discuss a requirement <ArrowUpRight aria-hidden="true" /></Link></Button>
        </div>
      </section>
    </PublicLayout>
  );
}
