import type { AppRole } from "@/lib/server/postgres";
import type { LearningHubData } from "@/lib/learning-hub";
import { demoProgrammes } from "@/lib/server/demo-data";

const courseId = "10000000-0000-4000-8000-000000000001";
const courseName = "Accounting & Business Operations Internship";

const base: LearningHubData = {
  courses: [{ id: courseId, title: courseName, durationDays: 40, progress: 68, status: "in progress", instructor: "Priya Kapoor" }],
  schedule: [
    { id: "demo-session-mon", programmeId: courseId, course: courseName, day: "Monday", startsAt: "10:00", durationMinutes: 60, joinUrl: "", syncStatus: "pending", instructor: "Priya Kapoor" },
    { id: "demo-session-wed", programmeId: courseId, course: courseName, day: "Wednesday", startsAt: "14:30", durationMinutes: 75, joinUrl: "", syncStatus: "pending", instructor: "Priya Kapoor" },
    { id: "demo-session-fri", programmeId: courseId, course: courseName, day: "Friday", startsAt: "11:00", durationMinutes: 60, joinUrl: "", syncStatus: "pending", instructor: "Priya Kapoor" },
  ],
  resources: [
    { id: "demo-resource-1", programmeId: courseId, course: courseName, title: "Internship learner handbook", description: "Orientation, learning outcomes and weekly expectations.", url: "https://www.icsi.edu/media/webmodules/Academics/Guidelines_for_Internship.pdf", fileName: "Learner handbook.pdf" },
    { id: "demo-resource-2", programmeId: courseId, course: courseName, title: "Reconciliation practice notes", description: "Sample learning notes for the current module.", url: "https://www.accountingcoach.com/bank-reconciliation/explanation", fileName: "Study resource" },
  ],
  homework: [{ id: "demo-homework-1", programmeId: courseId, course: courseName, title: "Bank reconciliation worksheet", fileName: "reconciliation-practice.pdf", status: "reviewed", feedback: "Good structure. Review the two outstanding entries before the next session.", uploadedAt: "2026-12-05T12:00:00.000Z" }],
  attendance: [
    { id: "attendance-1", date: "2026-12-02", course: courseName, minutes: 55, status: "present" },
    { id: "attendance-2", date: "2026-12-04", course: courseName, minutes: 42, status: "late" },
    { id: "attendance-3", date: "2026-12-06", course: courseName, minutes: 0, status: "absent" },
    { id: "attendance-4", date: "2026-12-07", course: courseName, minutes: 60, status: "present" },
  ],
  payments: [
    { id: "pay-demo-1", student: "Aarav Sharma", course: courseName, amount: 2999, status: "captured", mode: "test", createdAt: "2026-12-02T08:30:00.000Z" },
    { id: "pay-demo-2", student: "Diya Nair", course: "GST Records & Compliance Practice", amount: 1999, status: "captured", mode: "live", createdAt: "2026-12-03T08:30:00.000Z" },
    { id: "pay-demo-3", student: "Kabir Shah", course: courseName, amount: 2999, status: "failed", mode: "test", createdAt: "2026-12-04T08:30:00.000Z" },
  ],
  documentStatus: { acceptanceReady: true, certificateReady: false },
  integrations: { microsoft: false, razorpayTest: false, razorpayLive: false },
};

const studentHomework = new Map<string, LearningHubData["homework"]>();
const demoFiles = new Map<string, { fileName: string; mimeType: string; base64: string }>();
const addedSchedule: LearningHubData["schedule"] = [];
const addedResources: LearningHubData["resources"] = [];
const demoTemplates = new Map<string, { fileName: string; contentBase64: string; placements: { field: string; page: number; x: number; y: number; fontSize: number }[] }>();
const completedDemoStudents = new Set<string>();

export function learningHubDemo(role: AppRole, userId?: string): LearningHubData {
  const data = structuredClone(base);
  if (role === "admin") data.courses = demoProgrammes.map((item) => ({ id: item.id, title: item.title, durationDays: item.duration_days ?? 40, progress: 0, status: item.status, instructor: "Priya Kapoor" }));
  data.schedule = [...data.schedule, ...structuredClone(addedSchedule)];
  data.resources = [...data.resources, ...structuredClone(addedResources)];
  if (role === "student") {
    if (userId && studentHomework.has(userId)) data.homework = [...data.homework, ...structuredClone(studentHomework.get(userId)!)];
    return data;
  }
  if (role === "mentor") return { ...data, courses: data.courses.map((course) => ({ ...course, progress: 68 })), homework: [] };
  return data;
}

export function saveDemoHomework(userId: string, entry: { programmeId: string; title: string; fileName: string; mimeType: string; base64: string }) {
  const list = studentHomework.get(userId) ?? [];
  const item: LearningHubData["homework"][number] = {
    id: crypto.randomUUID(), programmeId: entry.programmeId, course: courseName, title: entry.title,
    fileName: entry.fileName, status: "submitted", feedback: "Awaiting instructor review.", uploadedAt: new Date().toISOString(),
  };
  studentHomework.set(userId, [...list, item]);
  demoFiles.set(item.id, { fileName: entry.fileName, mimeType: entry.mimeType, base64: entry.base64 });
  return item;
}

export function getDemoHomeworkFile(id: string, userId: string) {
  const file = demoFiles.get(id);
  const ownsFile = (studentHomework.get(userId) ?? []).some((item) => item.id === id);
  return ownsFile && file ? file : null;
}

export function saveDemoSchedule(item: LearningHubData["schedule"][number]) {
  const saved = { ...item, id: crypto.randomUUID() };
  addedSchedule.push(saved);
  return saved;
}

export function saveDemoResource(item: LearningHubData["resources"][number]) {
  const saved = { ...item, id: crypto.randomUUID() };
  addedResources.push(saved);
  return saved;
}

export function saveDemoTemplate(type: "acceptance" | "certificate", template: { fileName: string; contentBase64: string; placements: { field: string; page: number; x: number; y: number; fontSize: number }[] }) {
  demoTemplates.set(type, template);
}

export function getDemoTemplate(type: "acceptance" | "certificate") {
  return demoTemplates.get(type);
}

export function setDemoCourseComplete(studentId: string, complete: boolean) {
  if (complete) completedDemoStudents.add(studentId);
  else completedDemoStudents.delete(studentId);
}

export function isDemoCourseComplete(studentId: string) {
  return completedDemoStudents.has(studentId);
}
