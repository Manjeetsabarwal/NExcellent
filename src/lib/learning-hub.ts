export type LearningCourse = {
  id: string;
  title: string;
  durationDays: number;
  progress: number;
  status: string;
  instructor: string;
};

export type LearningSchedule = {
  id: string;
  programmeId: string;
  course: string;
  day: string;
  startsAt: string;
  durationMinutes: number;
  joinUrl: string;
  syncStatus: "manual" | "pending" | "connected" | "error";
  instructor: string;
};

export type LearningResource = {
  id: string;
  programmeId: string;
  course: string;
  title: string;
  description: string;
  url: string;
  fileName?: string;
};

export type HomeworkItem = {
  id: string;
  programmeId: string;
  course: string;
  title: string;
  fileName: string;
  status: "submitted" | "reviewed" | "revision_required";
  feedback: string;
  uploadedAt: string;
};

export type AttendanceItem = { id: string; date: string; course: string; minutes: number; status: "present" | "late" | "absent" | "excused" };

export type PaymentItem = { id: string; student: string; course: string; amount: number; status: "captured" | "failed" | "refunded"; mode: "demo" | "test" | "live"; createdAt: string };

export type LearningHubData = {
  courses: LearningCourse[];
  schedule: LearningSchedule[];
  resources: LearningResource[];
  homework: HomeworkItem[];
  attendance: AttendanceItem[];
  payments: PaymentItem[];
  documentStatus: { acceptanceReady: boolean; certificateReady: boolean };
  integrations: { microsoft: boolean; razorpayTest: boolean; razorpayLive: boolean };
};
