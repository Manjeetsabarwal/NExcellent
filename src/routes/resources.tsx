import { ArrowRight, BookOpenText } from "lucide-react";
import { createFileRoute, Link } from "@tanstack/react-router";

import { Button } from "@/components/ui/button";
import { NCPL_IMAGES, PageIntro, PublicLayout } from "@/components/ncpl-public";
import { getPageMeta, resources } from "@/lib/ncpl-data";

export const Route = createFileRoute("/resources")({
  component: ResourcesPage,
  head: () => ({ meta: getPageMeta("Resources & Learning Notes", "Browse practical sample notes on business operations, management reporting and structured professional learning.") }),
});

function ResourcesPage() {
  return (
    <PublicLayout>
      <PageIntro eyebrow="Resources" title="Useful thinking for work and learning." description="Sample notes and learning guides to help teams organise business information and learners make more of their practice." image={NCPL_IMAGES.documents} imageAlt="Documents and notes prepared for review" />
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-18 lg:px-8">
        <div className="mb-8 flex items-center gap-3 text-sm text-muted-foreground"><BookOpenText size={18} className="text-brand-blue" /><span>Sample editorial library · content shown for preview</span></div>
        <div className="grid gap-4 lg:grid-cols-3">
          {resources.map((item) => <article key={item.title} className="flex min-h-72 flex-col border border-border bg-card p-5 sm:p-6">
            <p className="text-xs font-bold uppercase tracking-[0.1em] text-brand-blue">{item.category}</p>
            <h2 className="mt-4 text-xl font-semibold leading-7 text-foreground">{item.title}</h2>
            <p className="mt-3 flex-1 text-sm leading-6 text-muted-foreground">{item.excerpt}</p>
            <div className="mt-5 flex items-center justify-between gap-3 border-t border-border pt-4 text-xs text-muted-foreground"><span>{item.readTime}</span><span>{item.date}</span></div>
            <Button asChild variant="link" className="mt-3 h-auto justify-start px-0"><Link to="/contact">Ask about this topic <ArrowRight aria-hidden="true" /></Link></Button>
          </article>)}
        </div>
      </section>
    </PublicLayout>
  );
}
