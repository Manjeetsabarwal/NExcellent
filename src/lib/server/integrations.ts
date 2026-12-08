import { dbQuery } from "@/lib/server/postgres";

function encode(bytes: Uint8Array) {
  let binary = "";
  for (let offset = 0; offset < bytes.length; offset += 0x8000) binary += String.fromCharCode(...bytes.subarray(offset, Math.min(offset + 0x8000, bytes.length)));
  return btoa(binary);
}

function decode(value: string) {
  return Uint8Array.from(atob(value), (char) => char.charCodeAt(0));
}

async function cryptoKey() {
  const secret = process.env.INTEGRATION_ENCRYPTION_KEY;
  if (!secret || secret.length < 32) throw new Error("Set an INTEGRATION_ENCRYPTION_KEY with at least 32 characters in the server deployment settings.");
  const keyBytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(secret));
  return crypto.subtle.importKey("raw", keyBytes, { name: "AES-GCM" }, false, ["encrypt", "decrypt"]);
}

export async function encryptConfiguration(value: unknown) {
  const key = await cryptoKey();
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ciphertext = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(JSON.stringify(value))));
  return `${encode(iv)}.${encode(ciphertext)}`;
}

export async function decryptConfiguration(value: string) {
  const [ivPart, ciphertextPart] = value.split(".");
  if (!ivPart || !ciphertextPart) throw new Error("Stored integration credentials are invalid.");
  const key = await cryptoKey();
  const plaintext = await crypto.subtle.decrypt({ name: "AES-GCM", iv: decode(ivPart) }, key, decode(ciphertextPart));
  return JSON.parse(new TextDecoder().decode(plaintext)) as Record<string, string>;
}

export async function getIntegrationConfiguration(provider: "microsoft" | "razorpay", environment: "production" | "test" | "live") {
  const rows = await dbQuery<{ encrypted_payload: string }>("select encrypted_payload from integration_credentials where provider=$1 and environment=$2 limit 1", [provider,environment]);
  if (!rows[0]) return null;
  return decryptConfiguration(rows[0].encrypted_payload);
}

async function microsoftAccessToken(config: Record<string, string>) {
  const form = new URLSearchParams({ client_id: config.clientId!, client_secret: config.clientSecret!, scope: "https://graph.microsoft.com/.default", grant_type: "client_credentials" });
  const response = await fetch(`https://login.microsoftonline.com/${encodeURIComponent(config.tenantId!)}/oauth2/v2.0/token`, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: form });
  const body = await response.json().catch(() => ({})) as { access_token?: string; error_description?: string };
  if (!response.ok || !body.access_token) throw new Error(body.error_description ?? "Microsoft Graph did not issue an access token.");
  return body.access_token;
}

export async function createTeamsSchedule(config: Record<string, string>, input: { course: string; day: string; startsAt: string; durationMinutes: number; durationDays: number; studentEmails: string[] }) {
  const token = await microsoftAccessToken(config);
  const weekdayIndex: Record<string, number> = { Sunday: 0, Monday: 1, Tuesday: 2, Wednesday: 3, Thursday: 4, Friday: 5, Saturday: 6 };
  const nowIndia = new Date(Date.now() + 330 * 60_000);
  const startDate = new Date(Date.UTC(nowIndia.getUTCFullYear(), nowIndia.getUTCMonth(), nowIndia.getUTCDate()));
  let delta = (weekdayIndex[input.day]! - startDate.getUTCDay() + 7) % 7;
  const [hour, minute] = input.startsAt.split(":").map(Number);
  if (delta === 0 && hour! * 60 + minute! <= nowIndia.getUTCHours() * 60 + nowIndia.getUTCMinutes()) delta = 7;
  startDate.setUTCDate(startDate.getUTCDate() + delta);
  const endDate = new Date(startDate);
  endDate.setUTCDate(endDate.getUTCDate() + Math.max(1, input.durationDays - 1));
  const localStart = `${startDate.toISOString().slice(0,10)}T${input.startsAt}:00`;
  const localEnd = new Date(Date.UTC(startDate.getUTCFullYear(), startDate.getUTCMonth(), startDate.getUTCDate(), hour!, minute! + input.durationMinutes));
  const body = {
    subject: `${input.course} · Internship session`,
    body: { contentType: "HTML", content: "NCPL internship class. Please join using the Teams link in your student dashboard." },
    start: { dateTime: localStart, timeZone: "India Standard Time" },
    end: { dateTime: `${startDate.toISOString().slice(0,10)}T${String(localEnd.getUTCHours()).padStart(2,"0")}:${String(localEnd.getUTCMinutes()).padStart(2,"0")}:00`, timeZone: "India Standard Time" },
    isOnlineMeeting: true,
    onlineMeetingProvider: "teamsForBusiness",
    recurrence: { pattern: { type: "weekly", interval: 1, daysOfWeek: [input.day.toLowerCase()], firstDayOfWeek: "sunday" }, range: { type: "endDate", startDate: startDate.toISOString().slice(0,10), endDate: endDate.toISOString().slice(0,10), recurrenceTimeZone: "India Standard Time" } },
    attendees: input.studentEmails.slice(0, 500).map((email) => ({ emailAddress: { address: email }, type: "required" })),
  };
  const response = await fetch(`https://graph.microsoft.com/v1.0/users/${encodeURIComponent(config.organizerEmail!)}/events`, { method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json", Prefer: 'outlook.timezone="India Standard Time"' }, body: JSON.stringify(body) });
  const result = await response.json().catch(() => ({})) as { id?: string; onlineMeeting?: { joinUrl?: string }; error?: { message?: string } };
  if (!response.ok || !result.id || !result.onlineMeeting?.joinUrl) throw new Error(result.error?.message ?? "Microsoft Graph did not return a Teams join link.");
  return { eventId: result.id, joinUrl: result.onlineMeeting.joinUrl };
}

export async function readTeamsAttendance(config: Record<string, string>, joinUrl: string) {
  const token = await microsoftAccessToken(config);
  const organizer = encodeURIComponent(config.organizerEmail!);
  const filter = `joinWebUrl eq '${joinUrl.replace(/'/g, "''")}'`;
  const meetingResponse = await fetch(`https://graph.microsoft.com/v1.0/users/${organizer}/onlineMeetings?${new URLSearchParams({ "$filter": filter, "$select": "id" })}`, { headers: { Authorization: `Bearer ${token}` } });
  const meetingBody = await meetingResponse.json().catch(() => ({})) as { value?: Array<{ id: string }>; error?: { message?: string } };
  if (!meetingResponse.ok) throw new Error(meetingBody.error?.message ?? "Microsoft Graph could not find the online meeting.");
  const meeting = meetingBody.value?.[0];
  if (!meeting) return [];
  const reportResponse = await fetch(`https://graph.microsoft.com/v1.0/users/${organizer}/onlineMeetings/${encodeURIComponent(meeting.id)}/attendanceReports`, { headers: { Authorization: `Bearer ${token}` } });
  const reportBody = await reportResponse.json().catch(() => ({})) as { value?: Array<{ id: string; meetingStartDateTime?: string }>; error?: { message?: string } };
  if (!reportResponse.ok) throw new Error(reportBody.error?.message ?? "Microsoft Graph could not read attendance reports.");
  const reports = (reportBody.value ?? []).filter((report) => report.meetingStartDateTime && Date.now() - Date.parse(report.meetingStartDateTime) <= 370 * 24 * 60 * 60 * 1000).slice(0, 30);
  const sessions = [] as Array<{ sessionDate: string; records: Array<{ email: string; minutes: number; recordId: string }> }>;
  for (const report of reports) {
    const recordResponse = await fetch(`https://graph.microsoft.com/v1.0/users/${organizer}/onlineMeetings/${encodeURIComponent(meeting.id)}/attendanceReports/${encodeURIComponent(report.id)}/attendanceRecords`, { headers: { Authorization: `Bearer ${token}` } });
    const recordBody = await recordResponse.json().catch(() => ({})) as { value?: Array<{ id?: string; emailAddress?: string; totalAttendanceInSeconds?: number }>; error?: { message?: string } };
    if (!recordResponse.ok) throw new Error(recordBody.error?.message ?? "Microsoft Graph could not read attendance records.");
    sessions.push({ sessionDate: report.meetingStartDateTime!.slice(0,10), records: (recordBody.value ?? []).map((record) => ({ email: (record.emailAddress ?? "").trim().toLowerCase(), minutes: Math.max(0, Math.round((record.totalAttendanceInSeconds ?? 0) / 60)), recordId: record.id ?? "" })).filter((record) => record.email) });
  }
  return sessions;
}
