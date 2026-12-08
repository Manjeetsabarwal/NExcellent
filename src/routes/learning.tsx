import { BookOpenCheck, ClipboardCheck, MessagesSquare, TrendingUp } from "lucide-react";
import { createFileRoute, Link } from "@tanstack/react-router";

import { Button } from "@/components/ui/button";
import { NCPL_IMAGES, PageIntro, PublicLayout, SectionHeading } from "@/components/ncpl-public";
import { getPageMeta } from "@/lib/ncpl-data";

export const Route = createFileRoute("/learning")({
  component: LearningPage,
  head: () => ({ meta: getPageMeta("Learning & Training", "Explore NCPL's structured learning experience, including curriculum, lessons, assignments, assessments, mentor support and progress tracking.") }),
});

function LearningPage() {
  return (
    <PublicLayout>
      <PageIntro eyebrow="Learning & training" title="A considered path from lesson to practice." description="A structured learning experience brings curriculum, guided lessons, assignments, assessments and mentor support together in a clear progression." image={NCPL_IMAGES.meeting} imageAlt="Learners working together around a desk" />
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-18 lg:px-8">
        <SectionHeading eyebrow="Learning ecosystem" title="Built to make progress visible" description="Each part of the learning flow supports a specific stage: understanding the idea, trying the work, receiving feedback and reflecting on what comes next." />
        <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: BookOpenCheck, title: "Curriculum", text: "A clear sequence of modules and lessons." },
            { icon: ClipboardCheck, title: "Practice", text: "Assignments and assessments built around sample scenarios." },
            { icon: MessagesSquare, title: "Mentor support", text: "A place for questions, feedback and guided review." },
            { icon: TrendingUp, title: "Progress", text: "Visibility into learning milestones and attendance." },
          ].map(({ icon: Icon, title, text }) => <article key={title} className="border border-border bg-card p-5"><span className="grid size-10 place-items-center rounded-md bg-brand-blue/10 text-brand-blue"><Icon size={19} aria-hidden="true" /></span><h2 className="mt-4 font-semibold text-foreground">{title}</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">{text}</p></article>)}
        </div>
      </section>
      <section className="border-y border-border bg-card">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:items-center lg:px-8">
          <div><p className="text-xs font-bold uppercase tracking-[0.12em] text-brand-blue">A learner's path</p><h2 className="mt-3 text-3xl font-semibold text-foreground">Learn, practise, review, repeat.</h2><p className="mt-4 text-sm leading-7 text-muted-foreground">From the first orientation to the final reflection, the platform is designed to make expectations and next steps easier to see.</p><Button asChild className="mt-6"><Link to="/internships">View programme outlines</Link></Button></div>
          <ol className="space-y-4">{["Explore your programme and curriculum", "Work through a lesson and learning notes", "Complete an assignment or assessment", "Review feedback and plan what comes next"].map((item, index) => <li key={item} className="flex gap-4 border-b border-border pb-4"><span className="grid size-8 shrink-0 place-items-center rounded-full bg-accent text-xs font-bold text-accent-foreground">{index + 1}</span><p className="pt-1 text-sm text-foreground">{item}</p></li>)}</ol>
        </div>
      </section>
      <section className="mx-auto flex max-w-7xl flex-col gap-5 px-4 py-12 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
        <p className="max-w-2xl text-sm leading-6 text-muted-foreground">Student sign-in, programme applications and daily activity reviews are connected to the NCPL backend once deployment credentials are configured. Study materials, assignments and assessments are planned for a later platform phase.</p>
        <Button asChild variant="outline"><Link to="/internship/login">Open internship portal</Link></Button>
      </section>
    </PublicLayout>
  );
}
