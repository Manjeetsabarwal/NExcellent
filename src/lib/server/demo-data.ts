export const demoProgrammes = [
  {
    id: "10000000-0000-4000-8000-000000000001", title: "Accounting & Business Operations Internship",
    slug: "accounting-business-operations", category: "University internship", domain: "Accounting",
    summary: "Practise everyday accounting workflows, source document review and clear business reporting with guided feedback.",
    duration: "8 weeks", duration_days: 40, fee: 0, topics: ["Bookkeeping", "Reconciliations", "MIS reporting"], status: "published", created_at: "2026-12-01T09:00:00.000Z",
  },
  {
    id: "10000000-0000-4000-8000-000000000002", title: "GST Records & Compliance Practice",
    slug: "gst-records-compliance", category: "Skill-based programme", domain: "Taxation",
    summary: "Learn to organise sample GST records, reconcile summaries and document recurring compliance steps.",
    duration: "6 weeks", duration_days: 30, fee: 0, topics: ["GST records", "Reconciliation"], status: "draft", created_at: "2026-12-02T09:00:00.000Z",
  },
];

export function createDemoProgramme(input: { title: string; slug: string; category: string; domain: string; summary: string; duration: string; durationDays: number; fee: number; topics: string[]; status: "draft" | "published" }) {
  const item = { id: crypto.randomUUID(), ...input, duration_days: input.durationDays, created_at: new Date().toISOString() };
  demoProgrammes.unshift(item);
  return item;
}

const approvedApplication = {
  id: "20000000-0000-4000-8000-000000000001", programme_id: demoProgrammes[0]!.id, status: "approved",
  institution: "Demo University", degree: "B.Com", semester: "Semester 5", academic_session: "2026–27",
  selected_topics: ["Bookkeeping", "Reconciliations"],
  created_at: "2026-12-03T10:30:00.000Z",
  programmes: { title: demoProgrammes[0]!.title, slug: demoProgrammes[0]!.slug },
};

const pendingApplication = {
  id: "20000000-0000-4000-8000-000000000002", programme_id: demoProgrammes[0]!.id, status: "submitted",
  institution: "Sample Institute of Commerce", degree: "BBA", semester: "Semester 3", academic_session: "2026–27",
  selected_topics: ["Reconciliations"],
  created_at: "2026-12-04T10:30:00.000Z",
  programmes: { title: demoProgrammes[0]!.title, slug: demoProgrammes[0]!.slug },
};

export function demoApplications(role: "student" | "mentor" | "admin") {
  return role === "admin" ? [pendingApplication, approvedApplication] : role === "student" ? [approvedApplication] : [];
}

export const demoActivities = [{
  id: "30000000-0000-4000-8000-000000000001", activity_date: "2026-12-05", topic: "Reconciliations",
  title: "Practised a bank reconciliation", work_performed: "Compared a sample cash book with a bank statement and noted timing differences for review.",
  learning_outcomes: "I can identify common reconciling items and explain why each one needs follow-up.",
  hours: 2.5, status: "submitted", mentor_feedback: "", marks: null, created_at: "2026-12-05T14:00:00.000Z",
  profiles: { full_name: "Aarav Sharma" },
}];
