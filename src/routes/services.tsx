import { createFileRoute, Link } from "@tanstack/react-router";

import { Button } from "@/components/ui/button";
import { NCPL_IMAGES, PageIntro, PublicLayout, SectionHeading, ServiceCard } from "@/components/ncpl-public";
import { getPageMeta, services } from "@/lib/ncpl-data";

const serviceGroups = [
  {
    title: "Registration & business setup",
    description: "Information and coordination support to help organise entity formation, business registrations and the documents that follow.",
    slugs: ["business-setup-registration", "business-licences-registrations", "trademark-coordination"],
  },
  {
    title: "Accounting, taxation & reporting",
    description: "Practical support for business records, tax information and management reporting routines.",
    slugs: ["accounting-bookkeeping", "gst-taxation", "financial-reporting-mis"],
  },
  {
    title: "Compliance & business operations",
    description: "Keep corporate tasks, people operations and business improvement work organised and visible.",
    slugs: ["roc-compliance", "payroll-hr", "business-consultancy"],
  },
];

export const Route = createFileRoute("/services")({
  component: ServicesPage,
  head: () => ({ meta: getPageMeta("Business Consultancy Services", "Explore business setup, registrations, accounting, taxation, compliance, licences, intellectual property coordination and operations support from NCPL.") }),
});

function ServicesPage() {
  return (
    <PublicLayout>
      <PageIntro eyebrow="NExcellent Consultancy · Business services" title="Practical support for the work of running a business." description="Explore support across registrations, accounting, taxation, corporate compliance, licensing coordination and business operations. We agree the scope and any specialist responsibilities with you before work begins." image={NCPL_IMAGES.office} imageAlt="Business team planning operational work" />
      <section className="border-b border-border bg-brand-navy text-white">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-[0.8fr_1.2fr] md:items-center lg:px-8">
          <h2 className="max-w-md text-2xl font-semibold leading-tight sm:text-3xl">Support from business setup through day-to-day operations.</h2>
          <p className="text-sm leading-7 text-white/80">From early business-structure questions to recurring finance and compliance routines, NCPL helps make responsibilities, records and open actions easier to manage. Registration, taxation, licence and intellectual-property requirements depend on your entity, activity and location; we clarify the appropriate scope and specialist involvement before defining the work.</p>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-18 lg:px-8">
        {serviceGroups.map((group) => <div key={group.title} className="mt-12 first:mt-0">
          <SectionHeading eyebrow="Business service area" title={group.title} description={group.description} />
          <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{group.slugs.map((slug) => { const service = services.find((item) => item.slug === slug); return service ? <ServiceCard key={service.slug} service={service} /> : null; })}</div>
        </div>)}
      </section>
      <section className="border-t border-border bg-card">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-4 py-12 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
          <div><h2 className="text-2xl font-semibold text-foreground">Need help choosing a service?</h2><p className="mt-2 text-sm text-muted-foreground">Tell us what you are trying to organise or improve.</p></div>
          <Button asChild><Link to="/contact">Discuss your needs</Link></Button>
        </div>
      </section>
    </PublicLayout>
  );
}
