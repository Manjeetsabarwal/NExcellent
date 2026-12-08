import { Mail, MapPin, Phone } from "lucide-react";
import { createFileRoute } from "@tanstack/react-router";

import { NCPL_IMAGES, PageIntro, PreviewForm, PublicLayout } from "@/components/ncpl-public";
import { getPageMeta } from "@/lib/ncpl-data";

export const Route = createFileRoute("/contact")({
  component: ContactPage,
  head: () => ({ meta: getPageMeta("Contact NCPL", "Contact NExcellent Consultancy about corporate services, internship programmes or professional learning.") }),
});

function ContactPage() {
  return (
    <PublicLayout>
      <PageIntro eyebrow="Contact NCPL" title="Start with a clear conversation." description="Tell us whether you are exploring consultancy support or a learning programme. The details below remain placeholders until NCPL confirms them." image={NCPL_IMAGES.office} imageAlt="Team planning and discussing work together" />
      <section className="mx-auto grid max-w-7xl gap-12 px-4 py-14 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:px-8">
        <div className="space-y-5">
          <h2 className="text-2xl font-semibold text-foreground">Company details</h2>
          <p className="text-sm leading-6 text-muted-foreground">Contact information has not been supplied for this preview. No phone number, email address or office location is invented here.</p>
          {[
            { icon: Mail, label: "Email", value: "To be confirmed" },
            { icon: Phone, label: "Telephone", value: "To be confirmed" },
            { icon: MapPin, label: "Office address", value: "To be confirmed" },
          ].map(({ icon: Icon, label, value }) => <div key={label} className="flex items-start gap-4 border-b border-border pb-4"><Icon size={18} className="mt-1 text-brand-blue" aria-hidden="true" /><div><p className="text-sm font-semibold text-foreground">{label}</p><p className="mt-1 text-sm text-muted-foreground">{value}</p></div></div>)}
        </div>
        <div className="border border-border bg-card p-5 sm:p-7">
          <p className="text-xs font-bold uppercase tracking-[0.12em] text-brand-blue">Business enquiry</p>
          <h2 className="mt-2 text-2xl font-semibold text-foreground">How can NCPL help?</h2>
          <p className="mt-2 text-sm text-muted-foreground">Preview form only. No information is sent or saved.</p>
          <div className="mt-6"><PreviewForm /></div>
        </div>
      </section>
    </PublicLayout>
  );
}
