export type ServiceInfo = {
  slug: string;
  title: string;
  shortDescription: string;
  overview: string;
  scope: string[];
  process: string[];
  benefits: string[];
  faqs: { question: string; answer: string }[];
};

export const services: ServiceInfo[] = [
  {
    slug: "accounting-bookkeeping",
    title: "Accounting & Bookkeeping",
    shortDescription: "Clear, dependable records that help your team understand the numbers behind the business.",
    overview: "Practical accounting support built around your operating rhythm. NCPL helps organise day-to-day records and present them in a consistent, useful format.",
    scope: ["Transaction categorisation and ledger upkeep", "Bank and account reconciliations", "Month-end record review", "Bookkeeping process documentation"],
    process: ["Understand your current records and reporting needs", "Agree the scope, schedule and required source documents", "Organise, review and reconcile the records", "Share an agreed summary and open-item list"],
    benefits: ["More consistent records", "Clearer month-end visibility", "A practical view of outstanding items"],
    faqs: [
      { question: "Can NCPL work with our existing accounting process?", answer: "The scope can be discussed around your current tools and records. Software access and any applicable professional requirements are confirmed before work begins." },
      { question: "Will this include an audit or certification?", answer: "No audit, certification or statutory sign-off is implied by this service description. Any such requirement must be separately assessed and confirmed." },
    ],
  },
  {
    slug: "gst-taxation",
    title: "GST & Taxation",
    shortDescription: "Organised tax records and practical coordination for recurring compliance work.",
    overview: "A structured approach to collecting, organising and reviewing tax-related information, with clear checkpoints for the business team.",
    scope: ["GST registration information and document coordination", "GST return records, reconciliations and filing coordination", "Income-tax and TDS information organisation where scoped", "Tax calendar, document checklists and follow-up tracking"],
    process: ["Map current registrations, records and deadlines", "Provide a document checklist and collection schedule", "Review available information and reconcile exceptions", "Coordinate the agreed filing or reporting next steps"],
    benefits: ["Fewer last-minute document gaps", "A clearer record of open questions", "More predictable compliance coordination"],
    faqs: [
      { question: "Does this page confirm NCPL is authorised to file on our behalf?", answer: "No. The scope and any required authorisation are confirmed for each engagement. This page does not claim statutory authorisation or qualifications." },
      { question: "Can you help organise historical records?", answer: "Historical record review can be discussed as a separately scoped engagement." },
    ],
  },
  {
    slug: "roc-compliance",
    title: "ROC & Corporate Compliance",
    shortDescription: "A more organised view of corporate records, recurring obligations and open actions.",
    overview: "Support for keeping company records, task lists and compliance timelines orderly. Specific filing scope is reviewed against the organisation's needs and applicable requirements.",
    scope: ["Private company, LLP and other entity record organisation", "Annual compliance calendar and filing-document coordination", "Event-based change checklists, such as director, address or name updates", "Action, status and closure tracking"],
    process: ["Review the entity's available records and requirements", "Build a scoped calendar and document request list", "Track actions, dependencies and pending information", "Share a completion and open-item summary"],
    benefits: ["A single view of upcoming actions", "Better-organised supporting records", "Clear ownership of open items"],
    faqs: [
      { question: "Does NCPL provide legal advice or statutory sign-off?", answer: "This service description does not imply legal advice, statutory sign-off or a professional credential. Any specialist requirement is identified and confirmed separately." },
      { question: "Can you support an existing compliance calendar?", answer: "Yes. Existing calendars and document registers can be reviewed during scoping." },
    ],
  },
  {
    slug: "payroll-hr",
    title: "Payroll & HR Services",
    shortDescription: "Reliable administrative rhythms for payroll inputs, employee records and people operations.",
    overview: "Administrative support that helps teams bring payroll inputs and HR records together in a consistent process, with clear review responsibilities.",
    scope: ["Payroll input and change tracking", "Employee record administration", "Attendance and leave data collation", "HR process and checklist documentation"],
    process: ["Map the current monthly people-operations cycle", "Agree secure document handoffs and review owners", "Compile and check the agreed inputs", "Share exceptions and a concise completion summary"],
    benefits: ["Fewer disconnected handoffs", "More consistent employee records", "A repeatable monthly workflow"],
    faqs: [
      { question: "Does this replace our HR or payroll system?", answer: "No. The service can support the process around existing systems; it does not imply a specific software platform." },
      { question: "How is sensitive employee information handled?", answer: "Data handling, access and retention arrangements must be agreed before any engagement. This public website does not collect employee records." },
    ],
  },
  {
    slug: "business-consultancy",
    title: "Business Consultancy",
    shortDescription: "Structured thinking for operational questions, planning priorities and process improvement.",
    overview: "A collaborative, practical review of a business question, with recommendations shaped around the available information and agreed objectives.",
    scope: ["Business and startup planning discussions", "Business process and operating-priority review", "Planning, pitch and management-document preparation support", "Action-plan and follow-up design"],
    process: ["Define the question and desired outcome", "Review context and available information", "Develop options and discuss trade-offs", "Document agreed actions and next steps"],
    benefits: ["A clearer problem statement", "Prioritised, practical next steps", "A shared record of decisions"],
    faqs: [
      { question: "Do you guarantee a particular business outcome?", answer: "No. Recommendations depend on the available information and execution context; business outcomes cannot be guaranteed." },
      { question: "Can the engagement be focused on one process?", answer: "Yes. The focus and format can be agreed during the initial discussion." },
    ],
  },
  {
    slug: "financial-reporting-mis",
    title: "Financial Reporting & MIS",
    shortDescription: "Useful management views that turn operational data into a clearer monthly conversation.",
    overview: "Reporting support focused on consistent definitions, readable summaries and a practical review cadence for business decision-makers.",
    scope: ["Management reporting structure", "Monthly MIS collation and formatting", "Variance and trend summaries", "Reporting definitions and process notes"],
    process: ["Agree the audience, questions and available data", "Define metrics, sources and reporting cadence", "Prepare a sample view and review it with stakeholders", "Refine the agreed reporting pack and handoff"],
    benefits: ["A more consistent reporting rhythm", "Clearer definitions behind key numbers", "Faster identification of items to review"],
    faqs: [
      { question: "Can you use our existing reports?", answer: "Yes. Existing reports can be reviewed and refined as part of the agreed scope." },
      { question: "Are forecasts or investment recommendations included?", answer: "Only if separately discussed and confirmed; this general service description does not constitute financial or investment advice." },
    ],
  },
  {
    slug: "business-setup-registration",
    title: "Business Setup & Registration Support",
    shortDescription: "A clear starting point for founders comparing business structures and registration requirements.",
    overview: "Early-stage business setup can involve several decisions and document handoffs. NCPL can help organise the information, explain the process at a high level and coordinate agreed registration steps with the appropriate professionals or authorities.",
    scope: ["Initial information for private company, LLP, OPC, partnership and proprietorship setup routes", "Founder, director, partner and entity document checklists", "Name, application and filing-information coordination", "Post-registration records and compliance-calendar setup"],
    process: ["Understand the proposed business activity and ownership context", "Discuss the relevant entity options and identify questions for specialist advice", "Prepare a document plan and assign information owners", "Coordinate agreed submission steps and organise the resulting records"],
    benefits: ["A more structured start for founders", "Clearer document ownership and next steps", "A transition from setup tasks into ongoing records"],
    faqs: [
      { question: "Does NCPL guarantee a registration or approval?", answer: "No. Decisions and processing timelines rest with the relevant authorities. The engagement scope and any required professional representation are agreed before work begins." },
      { question: "Can you advise which legal structure is right for me?", answer: "NCPL can help frame the operational questions. Legal, tax and investment advice should be obtained from appropriately qualified professionals for your circumstances." },
    ],
  },
  {
    slug: "business-licences-registrations",
    title: "Business Licences & Registrations",
    shortDescription: "Organised support for tracking business registrations, licence documents and renewal actions.",
    overview: "A growing business may need to coordinate registrations or licences based on its activity, location and operating model. NCPL helps teams clarify information requirements, organise records and track agreed application or renewal actions.",
    scope: ["Requirement and document checklists for relevant registrations", "Coordination support for examples such as Shop & Establishment, IEC, BIS, ISO, RERA, RCMC and RNI", "Application status, dependencies and licence-record organisation", "Renewal calendar and follow-up support"],
    process: ["Map the business activity and locations involved", "Confirm the relevant requirements with the appropriate specialist or authority", "Coordinate the agreed documents and submission information", "Maintain a record of status, renewal dates and outstanding actions"],
    benefits: ["A central view of key licence documents", "Fewer missed handoffs across application steps", "Clear renewal and follow-up ownership"],
    faqs: [
      { question: "Which licence is required for my business?", answer: "Requirements depend on the activity, location and current rules. They must be verified for your case with the relevant authority or qualified adviser." },
      { question: "Will NCPL represent us before every authority?", answer: "Representation is not assumed. Any filing, professional role or authorisation is explicitly confirmed as part of the engagement scope." },
    ],
  },
  {
    slug: "trademark-coordination",
    title: "Intellectual Property Coordination",
    shortDescription: "Structured document and status coordination for trademark and other brand-protection workflows.",
    overview: "Businesses benefit from an orderly process for checking a proposed mark, collecting supporting information and following an application through its milestones. NCPL can coordinate agreed administrative steps for trademark, copyright, patent or design-related workflows while specialist legal advice and decisions remain with the appropriate professionals and authorities.",
    scope: ["Proposed mark, owner and work-product information checklists", "Trademark search, application and renewal workflow coordination", "Copyright, patent or design documentation and status tracking where agreed", "Objection-response handoff and record-keeping coordination with specialists"],
    process: ["Capture the proposed mark, owner and intended use", "Coordinate an initial search and specialist review where required", "Organise application information and agreed documents", "Track official updates and outstanding actions"],
    benefits: ["A more organised application record", "Clear visibility into next steps and dependencies", "A practical handoff between business and specialist advisers"],
    faqs: [
      { question: "Does an initial search guarantee that a mark is available?", answer: "No. Search results are not a guarantee of registration or protection. Final assessment and decisions belong to the relevant professionals and authorities." },
      { question: "Is this a legal opinion?", answer: "No. This service description covers administrative coordination only; obtain legal advice from an appropriately qualified trademark professional." },
    ],
  },
];

export type ProgrammeInfo = {
  slug: string;
  title: string;
  category: "University internship" | "Skill-based internship";
  domain: string;
  duration: string;
  eligibility: string;
  summary: string;
  outcomes: string[];
  curriculum: string[];
  note: string;
};

export const programmes: ProgrammeInfo[] = [
  {
    slug: "university-internship",
    title: "University Internship Pathway",
    category: "University internship",
    domain: "Business operations",
    duration: "8–12 weeks",
    eligibility: "Students seeking structured work exposure; timing and requirements are discussed individually.",
    summary: "A guided internship structure for students who want to connect academic concepts with supervised business-process exercises.",
    outcomes: ["Understand common business workflows", "Prepare structured work notes", "Present a learning reflection"],
    curriculum: ["Workplace orientation and professional practice", "Business records and process mapping", "Supervised case exercises", "Reflection, feedback and final presentation"],
    note: "No university affiliation, credit approval or placement is implied. Students must confirm any institutional requirements with their university.",
  },
  {
    slug: "accounting-practice",
    title: "Accounting Operations Practicum",
    category: "Skill-based internship",
    domain: "Accounting & bookkeeping",
    duration: "8 weeks",
    eligibility: "Open to learners interested in business records and introductory accounting workflows.",
    summary: "A practice-led introduction to accounting operations using guided exercises and clearly labelled sample records.",
    outcomes: ["Organise sample source documents", "Practise transaction categorisation", "Prepare a basic reconciliation worksheet"],
    curriculum: ["Accounting records and source documents", "Ledger structure and transaction practice", "Reconciliation exercises", "Month-end summary and review"],
    note: "Learning exercises use sample data. Completion does not confer a professional qualification or statutory authorisation.",
  },
  {
    slug: "gst-compliance-practice",
    title: "GST Records & Compliance Practice",
    category: "Skill-based internship",
    domain: "GST & taxation",
    duration: "6 weeks",
    eligibility: "Learners with an interest in business documentation and tax administration.",
    summary: "An educational programme focused on organising sample tax records, mapping deadlines and reviewing common data checks.",
    outcomes: ["Create a document checklist", "Identify common data mismatches in exercises", "Track a sample compliance calendar"],
    curriculum: ["Business tax records and terminology", "Document collation practice", "Reconciliation and exception tracking", "Compliance calendar simulation"],
    note: "Educational content only; it is not legal or tax advice, an accredited credential, or a licence to provide professional services.",
  },
  {
    slug: "business-mis-foundations",
    title: "Business Finance & MIS Foundations",
    category: "Skill-based internship",
    domain: "Financial reporting",
    duration: "8 weeks",
    eligibility: "Learners interested in reporting, spreadsheets and business decision support.",
    summary: "A structured introduction to turning sample business data into clear management summaries and practical observations.",
    outcomes: ["Build a simple reporting view", "Explain a variance using sample data", "Present findings clearly"],
    curriculum: ["Data quality and metric definitions", "Spreadsheet reporting practice", "Variance and trend summaries", "Presentation and feedback"],
    note: "Sample exercises are educational and do not provide investment, audit or professional certification advice.",
  },
];

export const publicFaqs = [
  { question: "What does NCPL do?", answer: "NCPL presents corporate consultancy services alongside structured internship and professional learning programmes. Specific scope is confirmed before any engagement." },
  { question: "Are the internships affiliated with a university?", answer: "No affiliation is represented on this website. Students should confirm university approval, credit and documentation requirements with their institution." },
  { question: "Does completing a programme guarantee a job or placement?", answer: "No. Programme participation does not guarantee employment, placement, or a particular business outcome." },
  { question: "Can I enrol through this website?", answer: "This is a frontend preview. The enquiry and application forms demonstrate the intended experience but do not send or save information." },
  { question: "Are NCPL's services statutory or legal advice?", answer: "Service scope and any required authorisation or specialist qualification must be confirmed for each engagement. This website does not claim statutory authorisation." },
];

export const resources = [
  { category: "Business operations", readTime: "5 min read", title: "A calmer month-end starts with a clear close checklist", excerpt: "A practical example of how teams can map recurring close tasks, source documents and open questions.", date: "Learning note · sample content" },
  { category: "Career learning", readTime: "4 min read", title: "Turning an internship into a structured learning record", excerpt: "Simple prompts for tracking what you worked on, what you learned and what you want to practise next.", date: "Student guide · sample content" },
  { category: "Management reporting", readTime: "6 min read", title: "Three questions to ask before building a monthly MIS", excerpt: "Start with the decisions, define the metrics and clarify who owns the source data.", date: "Practice note · sample content" },
];

export const sampleStudents = [
  { id: "ST-2401", name: "Aarav Mehta", programme: "Accounting Operations Practicum", status: "Active", detail: "Batch AO-26B · joined 18 Nov 2026" },
  { id: "ST-2402", name: "Diya Nair", programme: "Business Finance & MIS Foundations", status: "Active", detail: "Batch FM-26A · joined 12 Nov 2026" },
  { id: "ST-2403", name: "Kabir Shah", programme: "GST Records & Compliance Practice", status: "Review due", detail: "Batch GST-26A · joined 03 Nov 2026" },
  { id: "ST-2404", name: "Ananya Rao", programme: "University Internship Pathway", status: "Active", detail: "Batch UIP-26C · joined 27 Oct 2026" },
  { id: "ST-2405", name: "Rohan Iyer", programme: "Accounting Operations Practicum", status: "Completed", detail: "Batch AO-26A · completed 21 Oct 2026" },
];

export const sampleAssignments = [
  { id: "AS-014", title: "Bank reconciliation worksheet", programme: "Accounting Operations", due: "Dec 10, 2026", status: "In progress" },
  { id: "AS-015", title: "Map a purchase-to-payment process", programme: "Business Operations", due: "Dec 13, 2026", status: "Not started" },
  { id: "AS-016", title: "Monthly MIS observation note", programme: "Financial Reporting", due: "Dec 16, 2026", status: "Submitted" },
];

export const sampleClasses = [
  { title: "Reconciliation walkthrough", date: "Tue, Dec 8", time: "11:00 AM", mentor: "Mentor team", mode: "Online · sample schedule" },
  { title: "Business records clinic", date: "Thu, Dec 10", time: "3:30 PM", mentor: "Mentor team", mode: "Online · sample schedule" },
  { title: "Open questions and review", date: "Mon, Dec 14", time: "12:00 PM", mentor: "Mentor team", mode: "Online · sample schedule" },
];

export const sampleAttendance = [
  { date: "Dec 03, 2026", session: "Source documents and ledgers", attendance: "Present" },
  { date: "Nov 30, 2026", session: "Introduction to reconciliations", attendance: "Present" },
  { date: "Nov 26, 2026", session: "Workplace orientation", attendance: "Absent" },
  { date: "Nov 24, 2026", session: "Programme welcome", attendance: "Present" },
];

export const sampleMaterials = [
  { title: "Bookkeeping foundations", type: "Study notes", size: "PDF · sample" },
  { title: "Reconciliation practice sheet", type: "Worksheet", size: "XLSX · sample" },
  { title: "Business process mapping guide", type: "Reference guide", size: "PDF · sample" },
];

export const sampleCertificate = {
  number: "NCPL-DEMO-2026-001",
  learner: "Sample learner",
  programme: "Accounting Operations Practicum",
  issued: "Sample date · Nov 2026",
  recordType: "DEMO RECORD — NOT OFFICIALLY VERIFIED",
  isOfficial: false,
};

export type DemoRecord = { id: string; name: string; detail: string; status: string };

export const adminCollections: Record<string, { title: string; description: string; records: DemoRecord[] }> = {
  students: { title: "Student management", description: "Sample learner records for the admin workspace.", records: sampleStudents.map((item) => ({ id: item.id, name: item.name, detail: `${item.programme} · ${item.detail}`, status: item.status })) },
  programmes: { title: "Programme management", description: "Learning pathways shown as sample records.", records: programmes.map((item, index) => ({ id: `PR-${String(index + 1).padStart(3, "0")}`, name: item.title, detail: `${item.category} · ${item.duration} · ${item.domain}`, status: "Draft preview" })) },
  batches: { title: "Batch management", description: "Sample cohorts and their current activity.", records: [{ id: "AO-26B", name: "Accounting Operations · Dec 2026", detail: "12 learners · mentor team assigned", status: "In progress" }, { id: "FM-26A", name: "Finance & MIS · Nov 2026", detail: "9 learners · mentor team assigned", status: "In progress" }, { id: "UIP-26C", name: "University pathway · Oct 2026", detail: "8 learners · sample cohort", status: "In progress" }] },
  courses: { title: "Course & curriculum", description: "Sample curriculum modules and lesson groups.", records: [{ id: "CR-101", name: "Accounting records", detail: "4 modules · 12 lessons · sample curriculum", status: "Published preview" }, { id: "CR-202", name: "Business reporting", detail: "3 modules · 9 lessons · sample curriculum", status: "Draft preview" }, { id: "CR-303", name: "GST documentation", detail: "4 modules · 11 lessons · sample curriculum", status: "Published preview" }] },
  mentors: { title: "Mentor management", description: "Placeholder mentor profiles; no real people are represented.", records: [{ id: "ME-01", name: "Mentor team — finance", detail: "Accounting and reporting · 2 sample batches", status: "Sample profile" }, { id: "ME-02", name: "Mentor team — operations", detail: "Business operations · 1 sample batch", status: "Sample profile" }] },
  assignments: { title: "Assignment management", description: "Sample assignments for the learning workspace.", records: sampleAssignments.map((item) => ({ id: item.id, name: item.title, detail: `${item.programme} · due ${item.due}`, status: item.status })) },
  assessments: { title: "Assessment management", description: "Practice assessments with sample availability states.", records: [{ id: "QZ-01", name: "Accounting foundations check-in", detail: "10 questions · 20 minutes · sample", status: "Available" }, { id: "QZ-02", name: "Data quality review", detail: "8 questions · 15 minutes · sample", status: "Draft" }] },
  attendance: { title: "Attendance management", description: "Sample session attendance records.", records: sampleAttendance.map((item, index) => ({ id: `AT-${index + 1}`, name: item.session, detail: item.date, status: item.attendance })) },
  certificates: { title: "Certificate records", description: "The records below are mock examples, not issued credentials.", records: [{ id: sampleCertificate.number, name: sampleCertificate.learner, detail: sampleCertificate.programme, status: "Demo only" }] },
  announcements: { title: "Announcements", description: "Draft messages prepared for a sample learner workspace.", records: [{ id: "AN-001", name: "December learning schedule", detail: "Student workspace · sample announcement", status: "Draft" }, { id: "AN-002", name: "Assignment review window", detail: "All active batches · sample announcement", status: "Scheduled preview" }] },
  reports: { title: "Reports & analytics", description: "Illustrative totals from this demonstration dataset.", records: [{ id: "RP-01", name: "Programme progress overview", detail: "4 programme types · mock data", status: "Preview" }, { id: "RP-02", name: "Attendance summary", detail: "4 session records · mock data", status: "Preview" }] },
  enquiries: { title: "Enquiry management", description: "No real enquiries are stored in this frontend preview.", records: [{ id: "EN-DEMO-01", name: "Sample business enquiry", detail: "Corporate services · placeholder record", status: "Demo only" }] },
};

export const mentorCollections: Record<string, { title: string; description: string; records: DemoRecord[] }> = {
  students: { title: "Assigned students", description: "Sample learners assigned to the mentor workspace.", records: sampleStudents.slice(0, 4).map((item) => ({ id: item.id, name: item.name, detail: item.programme, status: item.status })) },
  batches: { title: "Assigned batches", description: "Sample cohorts for mentor coordination.", records: [{ id: "AO-26B", name: "Accounting Operations · Dec 2026", detail: "12 learners · next review Dec 10", status: "Active" }, { id: "UIP-26C", name: "University pathway · Oct 2026", detail: "8 learners · next review Dec 12", status: "Active" }] },
  sessions: { title: "Upcoming sessions", description: "Illustrative class schedule; no meeting links are live.", records: sampleClasses.map((item, index) => ({ id: `CL-${index + 1}`, name: item.title, detail: `${item.date} · ${item.time} · ${item.mode}`, status: "Scheduled preview" })) },
  reviews: { title: "Assignment review queue", description: "Sample submissions awaiting a mentor review.", records: [{ id: "AS-014", name: "Bank reconciliation worksheet", detail: "Aarav Mehta · sample submission", status: "Review due" }, { id: "AS-016", name: "Monthly MIS observation note", detail: "Diya Nair · sample submission", status: "Review due" }] },
  progress: { title: "Student progress", description: "Illustrative progress snapshots for sample learners.", records: [{ id: "ST-2401", name: "Aarav Mehta", detail: "Accounting Operations · 68% complete", status: "On track" }, { id: "ST-2402", name: "Diya Nair", detail: "Business Finance & MIS · 54% complete", status: "On track" }, { id: "ST-2403", name: "Kabir Shah", detail: "GST Records & Compliance · 42% complete", status: "Check-in suggested" }] },
  announcements: { title: "Feedback & announcements", description: "Mentor notes and sample programme notices.", records: [{ id: "FB-01", name: "Weekly learning check-in", detail: "Draft feedback prompt · sample", status: "Ready to review" }, { id: "AN-01", name: "December schedule update", detail: "Learner announcement · sample", status: "Draft" }] },
};

export const studentSections = [
  { slug: "dashboard", label: "Overview" },
  { slug: "programmes", label: "My courses" },
  { slug: "schedule", label: "Class schedule" },
  { slug: "resources", label: "Resources" },
  { slug: "assignments", label: "Homework" },
  { slug: "progress", label: "Progress & attendance" },
  { slug: "documents", label: "Letters & certificates" },
  { slug: "activities", label: "Daily activities" },
];

export const adminSections = [
  { slug: "overview", label: "Overview" },
  { slug: "programmes", label: "Courses" },
  { slug: "schedule", label: "Schedule & resources" },
  { slug: "applications", label: "Applications" },
  { slug: "payments", label: "Payments" },
  { slug: "documents", label: "PDF templates" },
  { slug: "integrations", label: "Integrations" },
];

export const mentorSections = [
  { slug: "overview", label: "Overview" },
  { slug: "courses", label: "My courses" },
  { slug: "schedule", label: "Class schedule" },
  { slug: "resources", label: "Resources" },
  { slug: "reviews", label: "Review queue" },
];

export function getPageMeta(title: string, description: string) {
  const fullTitle = `${title} | NExcellent Consultancy`;
  return [
    { title: fullTitle },
    { name: "description", content: description },
    { property: "og:title", content: fullTitle },
    { property: "og:description", content: description },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ];
}
