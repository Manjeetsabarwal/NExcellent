import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { createFileRoute } from "@tanstack/react-router";
import { dbQuery, getCurrentUser, isLocalDemoUser, json } from "@/lib/server/postgres";
import { demoProgrammes } from "@/lib/server/demo-data";
import { getDemoTemplate, isDemoCourseComplete } from "@/lib/server/learning-hub-demo";

type Placement = { field: string; page: number; x: number; y: number; fontSize: number };

async function demoPdf(type: "acceptance" | "certificate", name: string, course: string) {
  const pdf = await PDFDocument.create();
  const page = pdf.addPage([595.28, 841.89]);
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const blue = rgb(0.23, 0.31, 0.83);
  page.drawText("DEMO PREVIEW · NOT AN OFFICIAL DOCUMENT", { x: 75, y: 785, size: 11, font: bold, color: rgb(0.76, 0.2, 0.2) });
  page.drawText("NExcellent Consultancy Private Limited", { x: 75, y: 735, size: 18, font: bold, color: blue });
  page.drawText(type === "acceptance" ? "Internship Acceptance Letter" : "Certificate of Completion", { x: 75, y: 675, size: 23, font: bold });
  page.drawText(type === "acceptance" ? "We are pleased to welcome" : "This certificate is presented to", { x: 75, y: 610, size: 13, font });
  page.drawText(name, { x: 75, y: 575, size: 23, font: bold, color: blue });
  page.drawText(type === "acceptance" ? "to the following learning programme:" : "for completing the following learning programme:", { x: 75, y: 530, size: 13, font });
  page.drawText(course, { x: 75, y: 492, size: 16, font: bold });
  page.drawText(`Issued: ${new Date().toLocaleDateString("en-IN")}`, { x: 75, y: 425, size: 12, font });
  page.drawText("This is a local demonstration document. Replace with an approved NCPL template before issuing official documents.", { x: 75, y: 80, size: 9, font, color: rgb(0.35, 0.35, 0.35) });
  return new Uint8Array(await pdf.save());
}

async function fillPdfTemplate(contentBase64: string, placements: Placement[], values: Record<string, string>) {
  const original = Uint8Array.from(atob(contentBase64), (char) => char.charCodeAt(0));
  const pdf = await PDFDocument.load(original);
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  for (const placement of placements) {
    const page = pdf.getPage(Math.min(Math.max(0, placement.page), pdf.getPageCount() - 1));
    const size = page.getSize();
    const text = values[placement.field] ?? "";
    if (text) page.drawText(text, { x: placement.x * size.width, y: size.height - placement.y * size.height, size: Math.min(36, Math.max(7, placement.fontSize)), font, color: rgb(0.12, 0.14, 0.19), maxWidth: size.width * 0.8 });
  }
  return new Uint8Array(await pdf.save());
}

export const Route = createFileRoute("/api/documents")({
  server: { handlers: {
    GET: async ({ request }) => {
      const user = await getCurrentUser(request);
      if (!user || user.role !== "student") return json({ error: "Sign in as a student to download your documents." }, user ? 403 : 401);
      const url = new URL(request.url);
      const type = url.searchParams.get("type");
      if (type !== "acceptance" && type !== "certificate") return json({ error: "Choose an acceptance letter or certificate." }, 400);
      let fullName = user.fullName;
      let courseName = demoProgrammes[0]!.title;
      let institution = "";
      let academicSession = "";
      let courseId = demoProgrammes[0]!.id;
      if (!isLocalDemoUser(user)) {
        try {
          const rows = await dbQuery<{ full_name: string; title: string; id: string; institution: string; academic_session: string; course_completed: boolean }>(`select p.full_name,pr.title,pr.id,a.institution,a.academic_session,a.course_completed
            from applications a join profiles p on p.id=a.student_id join programmes pr on pr.id=a.programme_id
            where a.student_id=$1 and a.status='approved' order by a.created_at desc limit 1`, [user.id]);
          if (!rows[0]) return json({ error: "Your acceptance letter will be available after your course application is approved." }, 404);
          fullName = rows[0].full_name;
          courseName = rows[0].title;
          courseId = rows[0].id;
          institution = rows[0].institution;
          academicSession = rows[0].academic_session;
          if (type === "certificate" && !rows[0].course_completed) return json({ error: "Your completion certificate will be available after your instructor marks the course complete." }, 403);
        } catch {
          return json({ error: "Document records are unavailable. Run the current PostgreSQL schema and try again." }, 503);
        }
      } else if (type === "certificate" && !isDemoCourseComplete(user.id)) {
        return json({ error: "Your completion certificate unlocks after your instructor marks the course complete." }, 403);
      }

      try {
        if (isLocalDemoUser(user)) {
          const template = getDemoTemplate(type);
          const values = { student_name: fullName, course_name: courseName, issue_date: new Date().toLocaleDateString("en-IN"), institution, academic_session: academicSession };
          const bytes = template ? await fillPdfTemplate(template.contentBase64, template.placements, values) : await demoPdf(type, fullName, courseName);
          return new Response(bytes, { headers: { "Content-Type": "application/pdf", "Content-Disposition": `attachment; filename="NCPL-${type}-demo.pdf"`, "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" } });
        }
        const templates = await dbQuery<{ file_name: string; content_base64: string; placements: Placement[] }>(`select file_name,content_base64,placements from pdf_templates
          where document_type=$1 and (programme_id=$2 or programme_id is null)
          order by (programme_id is null),updated_at desc limit 1`, [type, courseId]);
        if (!templates[0]) return json({ error: "NCPL has not uploaded an approved PDF template for this course yet." }, 404);
        const values: Record<string, string> = { student_name: fullName, course_name: courseName, issue_date: new Date().toLocaleDateString("en-IN"), institution, academic_session: academicSession };
        const bytes = await fillPdfTemplate(templates[0].content_base64, templates[0].placements ?? [], values);
        return new Response(bytes, { headers: { "Content-Type": "application/pdf", "Content-Disposition": `attachment; filename="NCPL-${type}-${user.id}.pdf"`, "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" } });
      } catch {
        return json({ error: "The PDF template could not be generated. Check that the uploaded PDF is valid." }, 422);
      }
    },
  } },
});
