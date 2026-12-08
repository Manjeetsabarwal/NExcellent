import { useState } from "react";
import { BadgeCheck, Search, ShieldAlert } from "lucide-react";
import { createFileRoute } from "@tanstack/react-router";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NCPL_IMAGES, PageIntro, PublicLayout } from "@/components/ncpl-public";
import { getPageMeta, sampleCertificate } from "@/lib/ncpl-data";

export const Route = createFileRoute("/verify-certificate")({
  component: VerifyCertificatePage,
  head: () => ({ meta: getPageMeta("Certificate Lookup", "Look up a clearly labelled sample certificate record. This frontend preview does not provide official certificate verification.") }),
});

function VerifyCertificatePage() {
  const [certificateNumber, setCertificateNumber] = useState("");
  const [searched, setSearched] = useState(false);
  const matchingSample = certificateNumber.trim().toUpperCase() === sampleCertificate.number;
  const handleSearch = () => setSearched(true);

  return (
    <PublicLayout>
      <PageIntro eyebrow="Certificate lookup" title="Check a certificate number." description="This public page demonstrates a sample lookup experience. No certificate is officially verified in this frontend preview." image={NCPL_IMAGES.documents} imageAlt="Paperwork prepared for a review" />
      <section className="mx-auto max-w-3xl px-4 py-14 sm:px-6 sm:py-18 lg:px-8">
        <div className="border border-border bg-card p-5 sm:p-7">
          <form onSubmit={(event) => { event.preventDefault(); handleSearch(); }} className="space-y-4">
            <div className="space-y-2"><Label htmlFor="certificate-number">Certificate number</Label><Input id="certificate-number" value={certificateNumber} onChange={(event) => { setCertificateNumber(event.target.value); setSearched(false); }} placeholder="Enter a certificate number" required /></div>
            <Button type="submit"><Search aria-hidden="true" /> Search sample records</Button>
          </form>
          <p className="mt-4 text-xs text-muted-foreground">Sample number for this preview: <span className="font-semibold text-foreground">{sampleCertificate.number}</span></p>
          {searched && matchingSample && <div role="status" className="mt-7 border border-brand-teal/50 bg-accent/50 p-5">
            <div className="flex gap-3"><BadgeCheck size={20} className="mt-0.5 shrink-0 text-accent-foreground" /><div><p className="text-sm font-bold text-accent-foreground">Sample record found</p><p className="mt-1 text-xs font-semibold text-accent-foreground">{sampleCertificate.recordType}</p></div></div>
            <dl className="mt-5 grid gap-4 border-t border-brand-teal/30 pt-4 sm:grid-cols-2"><div><dt className="text-xs text-muted-foreground">Learner</dt><dd className="mt-1 text-sm font-medium text-foreground">{sampleCertificate.learner}</dd></div><div><dt className="text-xs text-muted-foreground">Programme</dt><dd className="mt-1 text-sm font-medium text-foreground">{sampleCertificate.programme}</dd></div><div><dt className="text-xs text-muted-foreground">Issue date</dt><dd className="mt-1 text-sm font-medium text-foreground">{sampleCertificate.issued}</dd></div><div><dt className="text-xs text-muted-foreground">Record type</dt><dd className="mt-1 text-sm font-medium text-foreground">Mock example only</dd></div></dl>
            <p className="mt-5 text-xs leading-5 text-muted-foreground">This sample record is not an issued credential and does not establish official verification.</p>
          </div>}
          {searched && !matchingSample && <div role="status" className="mt-7 flex gap-3 border border-border bg-muted/40 p-4"><ShieldAlert size={18} className="mt-0.5 shrink-0 text-muted-foreground" /><p className="text-sm leading-6 text-muted-foreground">No matching sample record was found. This preview is not connected to an official certificate register.</p></div>}
        </div>
      </section>
    </PublicLayout>
  );
}
