import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { createFileRoute, Link } from "@tanstack/react-router";

import { Button } from "@/components/ui/button";
import { NCPL_IMAGES, PageIntro, PreviewForm, PublicLayout } from "@/components/ncpl-public";
import { getPageMeta, services } from "@/lib/ncpl-data";

export const Route = createFileRoute("/services/$slug")({
  component: ServiceDetailPage,
  head: ({ params }) => {
    const service = services.find((item) => item.slug === params.slug);
    return { meta: getPageMeta(service?.title ?? "Service details", service?.shortDescription ?? "Explore NCPL corporate consultancy service details.") };
  },
});

function ServiceDetailPage() {
  const { slug } = Route.useParams();
  const service = services.find((item) => item.slug === slug);
  if (!service) return <PublicLayout><PageIntro eyebrow="Service details" title="Service details" description="This service page is not available in the current preview." /><div className="mx-auto max-w-7xl px-4 py-8"><Button asChild variant="outline"><Link to="/services"><ArrowLeft /> Back to services</Link></Button></div></PublicLayout>;

  return (
    <PublicLayout>
      <PageIntro eyebrow="NCPL service" title={service.title} description={service.shortDescription} image={service.slug.includes("accounting") || service.slug.includes("reporting") ? NCPL_IMAGES.documents : NCPL_IMAGES.office} imageAlt="Business operations and records under review">
        <Button asChild><a href="#enquire">Discuss this service <ArrowRight aria-hidden="true" /></a></Button>
        <Button asChild variant="outline"><Link to="/services"><ArrowLeft aria-hidden="true" /> All services</Link></Button>
      </PageIntro>
      <section className="mx-auto grid max-w-7xl gap-12 px-4 py-14 sm:px-6 lg:grid-cols-[1.25fr_0.75fr] lg:px-8">
        <div className="space-y-12">
          <section><p className="text-xs font-bold uppercase tracking-[0.12em] text-brand-blue">Overview</p><p className="mt-3 max-w-3xl text-lg leading-8 text-foreground">{service.overview}</p></section>
          <section><h2 className="text-2xl font-semibold text-foreground">Scope of services</h2><ul className="mt-5 grid gap-3 sm:grid-cols-2">{service.scope.map((item) => <li key={item} className="flex gap-3 border border-border bg-card p-4 text-sm leading-6"><Check size={18} className="mt-0.5 shrink-0 text-brand-teal" />{item}</li>)}</ul></section>
          <section><h2 className="text-2xl font-semibold text-foreground">A clear working process</h2><ol className="mt-5 grid gap-4 sm:grid-cols-2">{service.process.map((item, index) => <li key={item} className="border-l-2 border-brand-teal pl-4"><span className="text-xs font-bold text-brand-blue">STEP 0{index + 1}</span><p className="mt-2 text-sm leading-6 text-foreground">{item}</p></li>)}</ol></section>
          <section><h2 className="text-2xl font-semibold text-foreground">What this can help with</h2><ul className="mt-4 space-y-3">{service.benefits.map((item) => <li key={item} className="flex items-center gap-3 text-sm text-muted-foreground"><span className="size-1.5 rounded-full bg-brand-teal" />{item}</li>)}</ul></section>
          <section><h2 className="text-2xl font-semibold text-foreground">Common questions</h2><div className="mt-4 divide-y divide-border border-y border-border">{service.faqs.map((faq) => <details key={faq.question} className="py-4"><summary className="cursor-pointer text-sm font-semibold text-foreground">{faq.question}</summary><p className="mt-3 max-w-3xl text-sm leading-6 text-muted-foreground">{faq.answer}</p></details>)}</div></section>
        </div>
        <aside id="enquire" className="self-start border border-border bg-card p-5 sm:p-6">
          <p className="text-xs font-bold uppercase tracking-[0.12em] text-brand-blue">Talk with NCPL</p>
          <h2 className="mt-2 text-xl font-semibold text-foreground">Discuss your requirements</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">A brief conversation can help establish whether the service is a fit and clarify the next step.</p>
          <div className="mt-6"><PreviewForm /></div>
        </aside>
      </section>
      <div className="border-t border-border bg-muted/50 px-4 py-4 text-center text-xs text-muted-foreground">Service scope and any applicable professional requirements are confirmed for each engagement. No statutory authorisation is implied here.</div>
    </PublicLayout>
  );
}
