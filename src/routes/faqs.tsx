import { createFileRoute, Link } from "@tanstack/react-router";

import { Button } from "@/components/ui/button";
import { NCPL_IMAGES, PageIntro, PublicLayout } from "@/components/ncpl-public";
import { getPageMeta, publicFaqs } from "@/lib/ncpl-data";

export const Route = createFileRoute("/faqs")({
  component: FaqPage,
  head: () => ({ meta: getPageMeta("Frequently Asked Questions", "Answers about NCPL's consultancy services, internship programmes, learning experience and this frontend preview.") }),
});

function FaqPage() {
  return (
    <PublicLayout>
      <PageIntro eyebrow="FAQs" title="A few useful things to know." description="Answers about NCPL's service scope, internship pathways and how the current website preview works." image={NCPL_IMAGES.desk} imageAlt="A business planning session" />
      <section className="mx-auto max-w-4xl px-4 py-14 sm:px-6 sm:py-18 lg:px-8">
        <div className="divide-y divide-border border-y border-border">
          {publicFaqs.map((faq) => <details key={faq.question} className="py-5"><summary className="cursor-pointer pr-5 text-base font-semibold text-foreground">{faq.question}</summary><p className="mt-3 max-w-3xl text-sm leading-7 text-muted-foreground">{faq.answer}</p></details>)}
        </div>
        <div className="mt-10 flex flex-wrap gap-3"><Button asChild><Link to="/contact">Ask a question</Link></Button><Button asChild variant="outline"><Link to="/verify-certificate">Certificate lookup</Link></Button></div>
      </section>
    </PublicLayout>
  );
}
