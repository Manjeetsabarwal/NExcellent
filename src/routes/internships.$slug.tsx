import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { createFileRoute, Link } from "@tanstack/react-router";

import { Button } from "@/components/ui/button";
import { NCPL_IMAGES, PageIntro, PreviewForm, PublicLayout } from "@/components/ncpl-public";
import { getPageMeta, programmes } from "@/lib/ncpl-data";

export const Route = createFileRoute("/internships/$slug")({
  component: ProgrammeDetailPage,
  head: ({ params }) => {
    const programme = programmes.find((item) => item.slug === params.slug);
    return { meta: getPageMeta(programme?.title ?? "Programme details", programme?.summary ?? "Explore an NCPL internship programme outline.") };
  },
});

function ProgrammeDetailPage() {
  const { slug } = Route.useParams();
  const programme = programmes.find((item) => item.slug === slug);
  if (!programme) return <PublicLayout><PageIntro eyebrow="Programme details" title="Programme details" description="This programme is not available in the current preview." /><div className="mx-auto max-w-7xl px-4 py-8"><Button asChild variant="outline"><Link to="/internships"><ArrowLeft /> Back to programmes</Link></Button></div></PublicLayout>;

  return (
    <PublicLayout>
      <PageIntro eyebrow={programme.category} title={programme.title} description={programme.summary} image={NCPL_IMAGES.learning} imageAlt="Students collaborating during an internship learning session">
        <Button asChild><a href="#apply">Apply for this programme <ArrowRight aria-hidden="true" /></a></Button>
        <Button asChild variant="outline"><Link to="/internships"><ArrowLeft aria-hidden="true" /> All programmes</Link></Button>
      </PageIntro>
      <section className="mx-auto grid max-w-7xl gap-12 px-4 py-14 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:px-8">
        <div className="space-y-10">
          <div className="grid gap-4 sm:grid-cols-2"><div className="border border-border bg-card p-5"><p className="text-xs font-bold uppercase tracking-[0.1em] text-muted-foreground">Duration</p><p className="mt-2 text-xl font-semibold text-foreground">{programme.duration}</p></div><div className="border border-border bg-card p-5"><p className="text-xs font-bold uppercase tracking-[0.1em] text-muted-foreground">Domain</p><p className="mt-2 text-xl font-semibold text-foreground">{programme.domain}</p></div></div>
          <section><h2 className="text-2xl font-semibold text-foreground">Who this programme is for</h2><p className="mt-3 text-sm leading-7 text-muted-foreground">{programme.eligibility}</p></section>
          <section><h2 className="text-2xl font-semibold text-foreground">Learning outcomes</h2><ul className="mt-4 grid gap-3">{programme.outcomes.map((item) => <li key={item} className="flex gap-3 text-sm leading-6 text-muted-foreground"><Check size={18} className="mt-0.5 shrink-0 text-brand-teal" />{item}</li>)}</ul></section>
          <section><h2 className="text-2xl font-semibold text-foreground">Curriculum outline</h2><ol className="mt-4 space-y-3">{programme.curriculum.map((item, index) => <li key={item} className="flex gap-4 border-b border-border pb-3"><span className="text-xs font-bold text-brand-blue">0{index + 1}</span><span className="text-sm text-foreground">{item}</span></li>)}</ol></section>
          <p className="border-l-2 border-brand-teal bg-accent/50 p-4 text-sm leading-6 text-accent-foreground">{programme.note}</p>
        </div>
        <aside id="apply" className="self-start border border-border bg-card p-5 sm:p-6">
          <p className="text-xs font-bold uppercase tracking-[0.12em] text-brand-blue">Programme interest</p>
          <h2 className="mt-2 text-xl font-semibold text-foreground">Application preview</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">Share your interest. This preview does not accept or store an application.</p>
          <div className="mt-6"><PreviewForm kind="application" /></div>
        </aside>
      </section>
    </PublicLayout>
  );
}
