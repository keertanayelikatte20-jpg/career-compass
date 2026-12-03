import { useRef, useState } from "react";
import { Streamdown } from "streamdown";
import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Code2,
  Download,
  FileText,
  Lightbulb,
  LoaderCircle,
  MessageCircle,
  Mic,
  Plus,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";

export type CareerToolKind = "resume" | "interview" | "mentor";

export type CareerToolsProps = {
  kind: CareerToolKind;
  profile: {
    name: string;
    education: string;
    career: string;
    skills: string[];
    goal: string;
  };
  askAI: (
    message: string,
    mode?: "mentor" | "resume" | "interview"
  ) => Promise<string>;
  onResumeSave?: (value: any) => void | Promise<void>;
  onNewChat?: () => void;
  initialResume?: any;
};

type ResumeEntry = {
  title: string;
  organization: string;
  dates: string;
  details: string;
};

type ResumeDraft = {
  name: string;
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  education: string;
  skills: string;
  summary: string;
  experience: ResumeEntry[];
  projects: ResumeEntry[];
};

type InterviewCategory =
  | "technical"
  | "hr"
  | "aptitude"
  | "coding"
  | "communication";

const STORAGE_LABEL =
  "Your work stays in this page until you save or download it.";

const questionSets: Record<InterviewCategory, string[]> = {
  technical: [
    "Walk me through a technical project you are proud of. What trade-offs did you make?",
    "How do you investigate a bug that you cannot reproduce consistently?",
    "How would you explain the difference between concurrency and parallelism?",
    "Tell me how you would design a reliable service for a sudden increase in traffic.",
  ],
  hr: [
    "Tell me about yourself and what brings you to this opportunity.",
    "Describe a time you received difficult feedback. What did you do with it?",
    "What kind of team environment helps you do your best work?",
    "What is a professional goal you are working toward right now?",
  ],
  aptitude: [
    "A product is discounted by 20%, then its sale price is increased by 20%. Is it back to its original price? Explain.",
    "How would you estimate the number of daily rides taken in your city? State your assumptions.",
    "A task takes one person 6 hours. At the same rate, how long would 3 people take? What assumptions matter?",
    "You have 8 identical-looking balls and one is heavier. How could you find it in two weighings?",
  ],
  coding: [
    "How would you find the first non-repeating character in a string? Discuss complexity.",
    "Describe an approach to detect a cycle in a linked list without extra memory.",
    "How would you merge two sorted arrays efficiently? Explain edge cases.",
    "Given a list of numbers and a target, how would you find whether two values sum to the target?",
  ],
  communication: [
    "Explain a complex idea from your field to someone new to it.",
    "How would you respectfully disagree with a teammate about a project decision?",
    "Give an example of how you kept people informed when a project changed direction.",
    "How would you clarify a vague request before starting work?",
  ],
};

const categoryLabels: Record<InterviewCategory, string> = {
  technical: "Technical",
  hr: "HR & behavioral",
  aptitude: "Aptitude",
  coding: "Coding",
  communication: "Communication",
};

const categoryIcons: Record<InterviewCategory, typeof Code2> = {
  technical: Code2,
  hr: UserRound,
  aptitude: Lightbulb,
  coding: Code2,
  communication: MessageCircle,
};

function blankEntry(): ResumeEntry {
  return { title: "", organization: "", dates: "", details: "" };
}

function asEntryList(value: unknown): ResumeEntry[] {
  if (!Array.isArray(value)) return [];
  return value.map((item: any) => {
    if (typeof item === "string") return { ...blankEntry(), details: item };
    return {
      title: String(item?.title ?? item?.role ?? item?.name ?? ""),
      organization: String(
        item?.organization ?? item?.company ?? item?.school ?? ""
      ),
      dates: String(item?.dates ?? item?.date ?? item?.period ?? ""),
      details: String(
        item?.details ?? item?.description ?? item?.bullets ?? ""
      ),
    };
  });
}

function makeDraft(
  profile: CareerToolsProps["profile"],
  initialResume: any
): ResumeDraft {
  const initialSkills = Array.isArray(initialResume?.skills)
    ? initialResume.skills.join(", ")
    : typeof initialResume?.skills === "string"
      ? initialResume.skills
      : profile.skills.join(", ");
  return {
    name:
      String(initialResume?.name ?? profile.name ?? "").trim() || "Your name",
    email: String(initialResume?.email ?? initialResume?.contact?.email ?? ""),
    phone: String(initialResume?.phone ?? initialResume?.contact?.phone ?? ""),
    location: String(
      initialResume?.location ?? initialResume?.contact?.location ?? ""
    ),
    linkedin: String(
      initialResume?.linkedin ?? initialResume?.contact?.linkedin ?? ""
    ),
    education: String(initialResume?.education ?? profile.education ?? ""),
    skills: initialSkills,
    summary: String(initialResume?.summary ?? ""),
    experience: asEntryList(initialResume?.experience),
    projects: asEntryList(initialResume?.projects),
  };
}

function emailIsValid(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

function cleanAscii(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\x20-\x7e]/g, " ");
}

function resumeHasNonAscii(draft: ResumeDraft): boolean {
  const values = [
    draft.name,
    draft.email,
    draft.phone,
    draft.location,
    draft.linkedin,
    draft.education,
    draft.skills,
    draft.summary,
    ...draft.experience.flatMap(entry => Object.values(entry)),
    ...draft.projects.flatMap(entry => Object.values(entry)),
  ];
  return values.some(value => /[^\x00-\x7f]/.test(value));
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function escapePdfText(value: string): string {
  return cleanAscii(value)
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)");
}

function wrappedAsciiLines(value: string, maxLength = 91): string[] {
  const words = cleanAscii(value).split(/\s+/).filter(Boolean);
  const result: string[] = [];
  let current = "";
  for (const word of words) {
    const pieces =
      word.length > maxLength
        ? (word.match(new RegExp(`.{1,${maxLength}}`, "g")) ?? [word])
        : [word];
    for (const piece of pieces) {
      if (current && `${current} ${piece}`.length > maxLength) {
        result.push(current);
        current = piece;
      } else {
        current = current ? `${current} ${piece}` : piece;
      }
    }
  }
  if (current) result.push(current);
  return result.length ? result : [""];
}

function makeResumePdf(
  draft: ResumeDraft,
  template: "classic" | "modern"
): Blob {
  const lines: string[] = [draft.name.trim() || "Your name"];
  const contact = [draft.email, draft.phone, draft.location, draft.linkedin]
    .map(s => s.trim())
    .filter(Boolean)
    .join(" | ");
  if (contact) lines.push(contact);
  lines.push("");
  const addSection = (heading: string, body: string[]) => {
    const content = body.map(line => line.trim()).filter(Boolean);
    if (!content.length) return;
    lines.push(heading.toUpperCase());
    lines.push(...content);
    lines.push("");
  };
  addSection("Professional summary", [draft.summary]);
  addSection("Education", [draft.education]);
  addSection("Skills", [
    draft.skills
      .split(/[\n,]/)
      .map(skill => skill.trim())
      .filter(Boolean)
      .join("  |  "),
  ]);
  addSection(
    "Experience",
    draft.experience.flatMap(item => [
      [item.title, item.organization, item.dates].filter(Boolean).join(" — "),
      item.details,
    ])
  );
  addSection(
    "Projects",
    draft.projects.flatMap(item => [
      [item.title, item.organization, item.dates].filter(Boolean).join(" — "),
      item.details,
    ])
  );

  const flatLines = lines.flatMap(line => wrappedAsciiLines(line));
  const pages: string[][] = [];
  for (let i = 0; i < flatLines.length; i += 50)
    pages.push(flatLines.slice(i, i + 50));
  if (!pages.length) pages.push(["Your name"]);

  const pageIds = pages.map((_, i) => 3 + i * 2);
  const objects: string[] = [];
  const setObject = (id: number, object: string) => {
    objects[id] = object;
  };
  setObject(1, "<< /Type /Catalog /Pages 2 0 R >>");
  setObject(
    2,
    `<< /Type /Pages /Kids [${pageIds.map(id => `${id} 0 R`).join(" ")}] /Count ${pages.length} >>`
  );
  pages.forEach((pageLines, pageIndex) => {
    const pageId = pageIds[pageIndex];
    const contentId = pageId + 1;
    const accent =
      template === "modern" && pageIndex === 0
        ? "q\n0.188 0.345 0.275 rg\n48 775 516 4 re f\nQ\n"
        : "";
    const commands =
      accent +
      pageLines
        .map((line, index) => {
          const y = 756 - index * 14;
          const fontSize = index === 0 && pageIndex === 0 ? 18 : 10;
          const font =
            index === 0 && pageIndex === 0 && template === "modern"
              ? "/F2"
              : "/F1";
          const centered =
            template === "classic" &&
            pageIndex === 0 &&
            (index === 0 || (index === 1 && Boolean(contact)));
          const estimatedWidth =
            line.length * fontSize * (index === 0 ? 0.55 : 0.5);
          const x = centered ? Math.max(48, (612 - estimatedWidth) / 2) : 48;
          return `BT ${font} ${fontSize} Tf ${x.toFixed(1)} ${y} Td (${escapePdfText(line)}) Tj ET`;
        })
        .join("\n");
    setObject(
      pageId,
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> /F2 << /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >> >> >> /Contents ${contentId} 0 R >>`
    );
    setObject(
      contentId,
      `<< /Length ${commands.length} >>\nstream\n${commands}\nendstream`
    );
  });

  let pdf = "%PDF-1.4\n";
  const offsets = [0];
  for (let id = 1; id < objects.length; id++) {
    offsets[id] = pdf.length;
    pdf += `${id} 0 obj\n${objects[id]}\nendobj\n`;
  }
  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length}\n0000000000 65535 f \n`;
  for (let id = 1; id < objects.length; id++)
    pdf += `${String(offsets[id]).padStart(10, "0")} 00000 n \n`;
  pdf += `trailer\n<< /Size ${objects.length} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;
  return new Blob([new TextEncoder().encode(pdf)], { type: "application/pdf" });
}

function makeUnicodePrintHtml(
  draft: ResumeDraft,
  template: "classic" | "modern"
): string {
  const contact = [draft.email, draft.phone, draft.location, draft.linkedin]
    .map(value => value.trim())
    .filter(Boolean);
  const section = (heading: string, content: string) =>
    content
      ? `<section><h2>${escapeHtml(heading)}</h2>${content}</section>`
      : "";
  const entries = (items: ResumeEntry[]) =>
    items
      .filter(entry => Object.values(entry).some(value => value.trim()))
      .map(
        entry =>
          `<article><h3>${escapeHtml([entry.title, entry.organization].filter(Boolean).join(" · "))}</h3>${entry.dates ? `<p class="dates">${escapeHtml(entry.dates)}</p>` : ""}${entry.details ? `<p>${escapeHtml(entry.details)}</p>` : ""}</article>`
      )
      .join("");
  const skills = draft.skills
    .split(/[\n,]/)
    .map(skill => skill.trim())
    .filter(Boolean)
    .join(" · ");
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${escapeHtml(draft.name.trim() || "Resume")} — Resume</title><style>
    @page { size: letter; margin: 0.65in; }
    * { box-sizing: border-box; }
    body { margin: 0; color: #25302c; font: 10.5pt/1.5 "Noto Sans", "Segoe UI", Arial, sans-serif; overflow-wrap: anywhere; }
    main { max-width: 8in; margin: 0 auto; }
    header { margin-bottom: 20px; padding-bottom: 12px; border-bottom: 1px solid #9baa9f; }
    .modern header { border-top: 5px solid #305846; padding-top: 12px; }
    .classic header { text-align: center; }
    h1 { margin: 0; color: #18221e; font-size: 23pt; line-height: 1.15; }
    .contact { margin: 8px 0 0; color: #58645e; white-space: pre-wrap; }
    section { margin: 0 0 16px; break-inside: avoid; }
    h2 { margin: 0 0 7px; padding-bottom: 4px; border-bottom: 1px solid #9baa9f; color: #305846; font-size: 10pt; letter-spacing: .08em; text-transform: uppercase; }
    .classic h2 { color: #25302c; }
    section > p, article > p { margin: 0 0 5px; white-space: pre-wrap; }
    article { margin: 0 0 9px; break-inside: avoid; }
    h3 { margin: 0 0 2px; font-size: 10.5pt; }
    .dates { color: #68736e; font-size: 9.5pt; }
    @media print { body { print-color-adjust: exact; -webkit-print-color-adjust: exact; } }
  </style></head><body><main class="${template}"><header><h1>${escapeHtml(draft.name.trim() || "Your name")}</h1>${contact.length ? `<p class="contact">${escapeHtml(contact.join(" · "))}</p>` : ""}</header>
    ${section("Professional summary", draft.summary.trim() ? `<p>${escapeHtml(draft.summary.trim())}</p>` : "")}
    ${section("Education", draft.education.trim() ? `<p>${escapeHtml(draft.education.trim())}</p>` : "")}
    ${section("Skills", skills ? `<p>${escapeHtml(skills)}</p>` : "")}
    ${section("Experience", entries(draft.experience))}
    ${section("Projects", entries(draft.projects))}
  </main></body></html>`;
}

function updateEntryList(
  list: ResumeEntry[],
  index: number,
  field: keyof ResumeEntry,
  value: string
): ResumeEntry[] {
  return list.map((entry, i) =>
    i === index ? { ...entry, [field]: value } : entry
  );
}

function EntryEditor({
  title,
  entries,
  onChange,
  onAdd,
  onRemove,
  onImprove,
  improvingIndex,
  improveErrors,
  kind,
}: {
  title: string;
  entries: ResumeEntry[];
  onChange: (index: number, field: keyof ResumeEntry, value: string) => void;
  onAdd: () => void;
  onRemove: (index: number) => void;
  onImprove?: (index: number) => Promise<void>;
  improvingIndex?: number | null;
  improveErrors?: Record<number, string>;
  kind: "experience" | "project";
}) {
  return (
    <section className="ct-edit-section">
      <div className="ct-section-title-row">
        <h3>{title}</h3>
        <button className="ct-text-button" type="button" onClick={onAdd}>
          <Plus size={15} /> Add {kind}
        </button>
      </div>
      {entries.length === 0 && (
        <p className="ct-empty-hint">
          Add relevant {kind} details when you are ready.
        </p>
      )}
      {entries.map((entry, index) => (
        <div className="ct-entry-editor" key={`${kind}-${index}`}>
          <div className="ct-entry-topline">
            <span>
              {kind === "experience"
                ? `Role ${index + 1}`
                : `Project ${index + 1}`}
            </span>
            <button
              className="ct-icon-button"
              type="button"
              aria-label={`Remove ${kind}`}
              onClick={() => onRemove(index)}
            >
              <Trash2 size={15} />
            </button>
          </div>
          <div className="ct-field-grid">
            <label className="ct-field">
              <span>
                {kind === "experience" ? "Role / title" : "Project name"}
              </span>
              <input
                className="input"
                value={entry.title}
                onChange={event => onChange(index, "title", event.target.value)}
                placeholder="Title"
              />
            </label>
            <label className="ct-field">
              <span>
                {kind === "experience"
                  ? "Company / organization"
                  : "Organization (optional)"}
              </span>
              <input
                className="input"
                value={entry.organization}
                onChange={event =>
                  onChange(index, "organization", event.target.value)
                }
                placeholder="Organization"
              />
            </label>
            <label className="ct-field ct-field-full">
              <span>Dates (optional)</span>
              <input
                className="input"
                value={entry.dates}
                onChange={event => onChange(index, "dates", event.target.value)}
                placeholder="e.g. 2023–2025"
              />
            </label>
            <label className="ct-field ct-field-full">
              <span>Impact, responsibilities, or details</span>
              <textarea
                className="input ct-textarea"
                value={entry.details}
                onChange={event =>
                  onChange(index, "details", event.target.value)
                }
                placeholder="Describe what you did and the results. Use one point per line."
                rows={3}
              />
            </label>
          </div>
          {kind === "project" &&
            onImprove &&
            Object.values(entry).some(value => value.trim()) && (
              <div className="ct-ai-row">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => void onImprove(index)}
                  disabled={improvingIndex !== null || !entry.details.trim()}
                >
                  <Sparkles size={14} />{" "}
                  {improvingIndex === index
                    ? "Improving…"
                    : improveErrors?.[index]
                      ? "Retry improvement"
                      : "Improve description"}
                </button>
                {improvingIndex === index && (
                  <span className="ct-hint" role="status">
                    <LoaderCircle size={13} className="ct-spin" /> Improving
                    from the facts you provided…
                  </span>
                )}
                {!entry.details.trim() && (
                  <span className="ct-hint">
                    Add project details first; AI uses only the facts you
                    provide.
                  </span>
                )}
                {improveErrors?.[index] && (
                  <span className="ct-inline-error" role="alert">
                    {improveErrors[index]}
                  </span>
                )}
              </div>
            )}
        </div>
      ))}
    </section>
  );
}

export function CareerTools({
  kind,
  profile,
  askAI,
  onResumeSave,
  onNewChat,
  initialResume,
}: CareerToolsProps) {
  const [draft, setDraft] = useState<ResumeDraft>(() =>
    makeDraft(profile, initialResume)
  );
  const [template, setTemplate] = useState<"classic" | "modern">(() =>
    initialResume?.template === "modern" ? "modern" : "classic"
  );
  const [resumeAttempted, setResumeAttempted] = useState(false);
  const [resumeSaving, setResumeSaving] = useState(false);
  const [resumeStatus, setResumeStatus] = useState("");
  const [resumeError, setResumeError] = useState("");
  const [projectImprovingIndex, setProjectImprovingIndex] = useState<
    number | null
  >(null);
  const [projectImproveErrors, setProjectImproveErrors] = useState<
    Record<number, string>
  >({});
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [summaryError, setSummaryError] = useState("");
  const [skillsAdvice, setSkillsAdvice] = useState("");
  const [skillsAdviceError, setSkillsAdviceError] = useState("");
  const [skillsAdviceLoading, setSkillsAdviceLoading] = useState(false);
  const [interviewCategory, setInterviewCategory] =
    useState<InterviewCategory>("technical");
  const [questionIndex, setQuestionIndex] = useState(0);
  const [interviewAnswer, setInterviewAnswer] = useState("");
  const [interviewFeedback, setInterviewFeedback] = useState("");
  const [interviewLoading, setInterviewLoading] = useState(false);
  const [interviewError, setInterviewError] = useState("");
  const [mockQuestions, setMockQuestions] = useState<string[] | null>(null);
  const [mockIndex, setMockIndex] = useState(0);
  const [mockFeedback, setMockFeedback] = useState<string[]>([]);
  const [mockCompleted, setMockCompleted] = useState(false);
  const [mentorMessages, setMentorMessages] = useState<
    Array<{ role: "user" | "assistant"; content: string }>
  >([]);
  const [mentorInput, setMentorInput] = useState("");
  const [mentorLoading, setMentorLoading] = useState(false);
  const [mentorError, setMentorError] = useState("");
  const [retryMentorMessage, setRetryMentorMessage] = useState("");
  const resumeSavingRef = useRef(false);
  const projectImprovingRef = useRef<number | null>(null);

  const setField = (field: keyof ResumeDraft, value: string) => {
    setDraft(current => ({ ...current, [field]: value }));
    setResumeStatus("");
    setResumeError("");
  };
  const updateExperience = (
    index: number,
    field: keyof ResumeEntry,
    value: string
  ) => {
    setDraft(current => ({
      ...current,
      experience: updateEntryList(current.experience, index, field, value),
    }));
    setResumeStatus("");
  };
  const updateProject = (
    index: number,
    field: keyof ResumeEntry,
    value: string
  ) => {
    setDraft(current => ({
      ...current,
      projects: updateEntryList(current.projects, index, field, value),
    }));
    setResumeStatus("");
  };

  const resumeIsValid =
    draft.name.trim().length > 0 && emailIsValid(draft.email);
  const resumeValidation = !draft.name.trim()
    ? "Add your name before saving or downloading."
    : !emailIsValid(draft.email)
      ? "Enter a valid email address before saving or downloading."
      : "";

  const saveResume = async () => {
    if (resumeSavingRef.current) return;
    setResumeAttempted(true);
    setResumeStatus("");
    setResumeError("");
    if (!resumeIsValid) return;
    const value = {
      ...draft,
      name: draft.name.trim(),
      email: draft.email.trim(),
      skills: draft.skills
        .split(/[\n,]/)
        .map(skill => skill.trim())
        .filter(Boolean),
      template,
    };
    if (!onResumeSave) {
      setResumeError(
        "Resume saving is not connected in this session. You can still download a PDF."
      );
      return;
    }
    resumeSavingRef.current = true;
    setResumeSaving(true);
    try {
      await onResumeSave(value);
      setResumeStatus("Resume saved.");
      toast.success("Resume saved");
    } catch (error) {
      setResumeError(
        error instanceof Error
          ? error.message
          : "Could not save your resume. Please try again."
      );
    } finally {
      resumeSavingRef.current = false;
      setResumeSaving(false);
    }
  };

  const downloadResume = () => {
    setResumeAttempted(true);
    setResumeStatus("");
    setResumeError("");
    if (!resumeIsValid) return;
    if (resumeHasNonAscii(draft)) {
      setResumeError(
        "This downloadable PDF uses an ASCII-only font and may not preserve all characters. Use Print / Save as PDF (Unicode) instead."
      );
      return;
    }
    try {
      const blob = makeResumePdf(draft, template);
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      const filename =
        (draft.name.trim() || "resume")
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "") || "resume";
      anchor.download = `${filename}-resume.pdf`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
      setResumeStatus("Your PDF download has started.");
      toast.success("Resume PDF downloaded");
    } catch (error) {
      setResumeError(
        error instanceof Error
          ? error.message
          : "Could not create the PDF. Please try again."
      );
    }
  };

  const printUnicodeResume = () => {
    setResumeAttempted(true);
    setResumeStatus("");
    setResumeError("");
    if (!resumeIsValid) return;
    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      setResumeError(
        "The print-ready resume was blocked. Allow pop-ups for this page, then try again."
      );
      return;
    }
    printWindow.document.open();
    printWindow.document.write(makeUnicodePrintHtml(draft, template));
    printWindow.document.close();
    printWindow.focus();
    window.setTimeout(() => printWindow.print(), 250);
    setResumeStatus(
      "Print-ready resume opened. Choose “Save as PDF” in the print dialog to preserve Unicode text."
    );
  };

  const improveProject = async (index: number) => {
    if (projectImprovingRef.current !== null) return;
    const project = draft.projects[index];
    if (!project?.details.trim()) return;
    projectImprovingRef.current = index;
    setProjectImprovingIndex(index);
    setProjectImproveErrors(current => ({ ...current, [index]: "" }));
    try {
      const response = await askAI(
        `Improve the clarity and resume-readiness of this project description using only the facts explicitly supplied below. Do not invent or infer technologies, actions, responsibilities, outcomes, metrics, or context. Preserve the original meaning; if the source is too sparse, make only a minimal wording improvement. Return only the revised description.\nProject name: ${project.title}\nOrganization: ${project.organization}\nDates: ${project.dates}\nDescription supplied by the user: ${project.details}`,
        "resume"
      );
      if (!response.trim())
        throw new Error(
          "The AI returned an empty description. Please try again."
        );
      setDraft(current => ({
        ...current,
        projects: updateEntryList(
          current.projects,
          index,
          "details",
          response.trim()
        ),
      }));
      setResumeStatus("");
    } catch (error) {
      setProjectImproveErrors(current => ({
        ...current,
        [index]:
          error instanceof Error
            ? error.message
            : "Could not improve this description. Please retry.",
      }));
    } finally {
      projectImprovingRef.current = null;
      setProjectImprovingIndex(null);
    }
  };

  const requestSummary = async () => {
    setSummaryLoading(true);
    setSummaryError("");
    try {
      const response = await askAI(
        `Write a concise, ATS-friendly professional resume summary (3–4 sentences, no invented qualifications) using only these details. Return only the summary paragraph.\nName: ${draft.name}\nTarget career: ${profile.career}\nGoal: ${profile.goal}\nEducation: ${draft.education}\nSkills: ${draft.skills}\nExperience: ${draft.experience.map(entry => `${entry.title} ${entry.organization}: ${entry.details}`).join("; ")}\nProjects: ${draft.projects.map(entry => `${entry.title}: ${entry.details}`).join("; ")}\nExisting summary: ${draft.summary}`,
        "resume"
      );
      if (!response.trim())
        throw new Error("The AI returned an empty summary. Please try again.");
      setDraft(current => ({ ...current, summary: response.trim() }));
    } catch (error) {
      setSummaryError(
        error instanceof Error
          ? error.message
          : "Could not generate a summary. Please try again."
      );
    } finally {
      setSummaryLoading(false);
    }
  };

  const requestSkillsAdvice = async () => {
    setSkillsAdviceLoading(true);
    setSkillsAdviceError("");
    try {
      const answer = await askAI(
        `Review these actual listed resume skills for a ${profile.career} direction: ${draft.skills || "None yet"}. In under 120 words, suggest how to group only the existing skills, then recommend at most three skills to LEARN next. Clearly separate existing skills from future learning suggestions. Do not claim the student possesses any unlisted skill or automatically add anything to the resume.`,
        "resume"
      );
      setSkillsAdvice(answer);
    } catch (error) {
      setSkillsAdviceError(
        error instanceof Error
          ? error.message
          : "Could not get suggestions. Please retry."
      );
    } finally {
      setSkillsAdviceLoading(false);
    }
  };

  const currentQuestion = mockQuestions
    ? mockQuestions[mockIndex]
    : questionSets[interviewCategory][questionIndex];

  const changeCategory = (category: InterviewCategory) => {
    setInterviewCategory(category);
    setQuestionIndex(0);
    setInterviewFeedback("");
    setInterviewAnswer("");
    setInterviewError("");
    setMockQuestions(null);
    setMockCompleted(false);
  };

  const switchQuestion = (direction: number) => {
    setQuestionIndex(
      index =>
        (index + direction + questionSets[interviewCategory].length) %
        questionSets[interviewCategory].length
    );
    setInterviewAnswer("");
    setInterviewFeedback("");
    setInterviewError("");
  };

  const startMock = () => {
    setMockQuestions(questionSets[interviewCategory].slice(0, 3));
    setMockIndex(0);
    setMockFeedback([]);
    setMockCompleted(false);
    setInterviewAnswer("");
    setInterviewFeedback("");
    setInterviewError("");
  };

  const requestInterviewFeedback = async () => {
    if (!interviewAnswer.trim() || !currentQuestion) return;
    setInterviewLoading(true);
    setInterviewError("");
    try {
      const response = await askAI(
        `Act as a supportive interview coach. Give specific, constructive feedback on this candidate's answer. Include what worked, what to improve, and an example of a stronger structure or follow-up. Do not invent facts about them. Keep the feedback concise.\nCategory: ${categoryLabels[interviewCategory]}\nQuestion: ${currentQuestion}\nCandidate answer: ${interviewAnswer.trim()}\nTarget career: ${profile.career}`,
        "interview"
      );
      if (!response.trim())
        throw new Error("The AI returned empty feedback. Please try again.");
      setInterviewFeedback(response.trim());
      if (mockQuestions) {
        setMockFeedback(previous => {
          const next = [...previous];
          next[mockIndex] = response.trim();
          return next;
        });
      }
    } catch (error) {
      setInterviewError(
        error instanceof Error
          ? error.message
          : "Could not get feedback. Please try again."
      );
    } finally {
      setInterviewLoading(false);
    }
  };

  const advanceMock = () => {
    if (!mockQuestions || !interviewFeedback) return;
    if (mockIndex + 1 >= mockQuestions.length) {
      setMockCompleted(true);
      setMockQuestions(null);
      setInterviewAnswer("");
      setInterviewFeedback("");
      setInterviewError("");
      return;
    }
    setMockIndex(index => index + 1);
    setInterviewAnswer("");
    setInterviewFeedback("");
    setInterviewError("");
  };

  const askMentor = async (message: string) => {
    setMentorLoading(true);
    setMentorError("");
    setRetryMentorMessage(message);
    try {
      const response = await askAI(
        `You are a thoughtful career mentor. Give practical, supportive, honest guidance. Ask a clarifying question if important context is missing; do not claim certainty or invent user credentials.\nContext shared by the user: name=${profile.name}; education=${profile.education}; career direction=${profile.career}; skills=${profile.skills.join(", ")}; goal=${profile.goal}.\nUser message: ${message}`,
        "mentor"
      );
      if (!response.trim())
        throw new Error("The AI returned an empty reply. Please try again.");
      setMentorMessages(messages => [
        ...messages,
        { role: "assistant", content: response.trim() },
      ]);
      setRetryMentorMessage("");
    } catch (error) {
      setMentorError(
        error instanceof Error
          ? error.message
          : "Could not get a reply. Please retry."
      );
    } finally {
      setMentorLoading(false);
    }
  };

  const submitMentorMessage = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const message = mentorInput.trim();
    if (!message || mentorLoading) return;
    setMentorInput("");
    setMentorMessages(messages => [
      ...messages,
      { role: "user", content: message },
    ]);
    void askMentor(message);
  };

  const startNewMentorChat = () => {
    setMentorMessages([]);
    setMentorInput("");
    setMentorError("");
    setRetryMentorMessage("");
    onNewChat?.();
  };

  return (
    <div
      className={`ct ${kind === "resume" ? "ct-resume" : kind === "interview" ? "ct-interview" : "ct-mentor"}`}
    >
      <style>{`
        .ct { color: var(--ink); width: 100%; }
        .ct * { box-sizing: border-box; }
        .ct button { font: inherit; }
        .ct .panel { background: var(--surface); border: 1px solid var(--line); border-radius: 18px; }
        .ct .eyebrow { color: var(--green); font-size: 11px; font-weight: 750; letter-spacing: .11em; text-transform: uppercase; }
        .ct .muted { color: var(--muted-text); }
        .ct .btn { display: inline-flex; align-items: center; justify-content: center; gap: 8px; border: 1px solid var(--line); border-radius: 10px; padding: 10px 14px; font-size: 13px; font-weight: 650; cursor: pointer; transition: background .16s ease, transform .16s ease, border-color .16s ease; }
        .ct .btn:hover:not(:disabled) { transform: translateY(-1px); }
        .ct .btn:disabled { cursor: not-allowed; opacity: .58; }
        .ct .btn-primary { color: #fff; background: var(--green); border-color: var(--green); }
        .ct .btn-primary:hover:not(:disabled) { filter: brightness(.96); }
        .ct .btn-secondary { color: var(--ink); background: var(--surface); }
        .ct .badge { display: inline-flex; align-items: center; gap: 6px; border-radius: 999px; padding: 5px 9px; background: var(--soft-green); color: var(--green); font-size: 11px; font-weight: 700; }
        .ct .input { width: 100%; min-width: 0; border: 1px solid var(--line); border-radius: 9px; padding: 10px 11px; color: var(--ink); background: var(--surface); font: inherit; font-size: 13px; line-height: 1.45; outline: none; transition: border-color .16s, box-shadow .16s; }
        .ct .input:focus { border-color: var(--green); box-shadow: 0 0 0 3px color-mix(in srgb, var(--green) 14%, transparent); }
        .ct .input::placeholder { color: var(--muted-text); opacity: .75; }
        .ct .section-heading { color: var(--ink); font-size: 15px; font-weight: 750; }
        .ct-heading { display: flex; justify-content: space-between; align-items: flex-start; gap: 18px; margin: 2px 0 20px; }
        .ct-heading h2 { margin: 5px 0 5px; font-size: clamp(22px, 3vw, 28px); line-height: 1.18; letter-spacing: -.035em; }
        .ct-heading p { max-width: 650px; margin: 0; color: var(--muted-text); font-size: 13px; line-height: 1.55; }
        .ct-heading-icon { display: grid; width: 44px; height: 44px; flex: 0 0 auto; place-items: center; border: 1px solid var(--line); border-radius: 13px; color: var(--green); background: var(--soft-green); }
        .ct-resume-grid { display: grid; grid-template-columns: minmax(0, 1fr) minmax(330px, .82fr); align-items: start; gap: 18px; }
        .ct-editor, .ct-preview { padding: 20px; }
        .ct-editor-head, .ct-preview-head, .ct-section-title-row, .ct-entry-topline { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
        .ct-editor-head { margin-bottom: 17px; }
        .ct-editor-head h3, .ct-preview-head h3 { margin: 0; font-size: 15px; }
        .ct-editor-head p, .ct-preview-head p { margin: 3px 0 0; color: var(--muted-text); font-size: 11px; }
        .ct-form-section { margin: 0 0 20px; }
        .ct-form-section h3, .ct-edit-section h3 { margin: 0; color: var(--ink); font-size: 13px; font-weight: 750; }
        .ct-fields { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-top: 12px; }
        .ct-field { display: flex; min-width: 0; flex-direction: column; gap: 6px; color: var(--muted-text); font-size: 11px; font-weight: 650; }
        .ct-field-full { grid-column: 1 / -1; }
        .ct-textarea { min-height: 86px; resize: vertical; }
        .ct-summary-textarea { min-height: 115px; }
        .ct-ai-row { display: flex; flex-wrap: wrap; align-items: center; gap: 9px; margin-top: 9px; }
        .ct-inline-error { color: #b42318; font-size: 12px; line-height: 1.45; }
        .ct-inline-success { display: inline-flex; align-items: center; gap: 5px; color: var(--green); font-size: 12px; font-weight: 650; }
        .ct-hint { color: var(--muted-text); font-size: 11px; line-height: 1.5; }
        .ct-edit-section { border-top: 1px solid var(--line); padding-top: 17px; margin-top: 18px; }
        .ct-text-button { display: inline-flex; align-items: center; gap: 5px; padding: 5px 0; border: 0; color: var(--green); background: transparent; font-size: 11px; font-weight: 700; cursor: pointer; }
        .ct-empty-hint { margin: 11px 0 0; color: var(--muted-text); font-size: 12px; }
        .ct-entry-editor { margin-top: 12px; padding: 12px; border: 1px solid var(--line); border-radius: 12px; background: color-mix(in srgb, var(--canvas) 48%, var(--surface)); }
        .ct-entry-topline { margin-bottom: 10px; color: var(--ink); font-size: 11px; font-weight: 750; }
        .ct-icon-button { display: inline-grid; width: 28px; height: 28px; place-items: center; border: 1px solid var(--line); border-radius: 8px; color: var(--muted-text); background: var(--surface); cursor: pointer; }
        .ct-icon-button:hover { color: #b42318; }
        .ct-field-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
        .ct-template-row { display: grid; grid-template-columns: 1fr 1fr; gap: 9px; margin: 11px 0 17px; }
        .ct-template-button { display: flex; align-items: center; gap: 9px; padding: 10px; text-align: left; border: 1px solid var(--line); border-radius: 11px; color: var(--ink); background: var(--surface); cursor: pointer; }
        .ct-template-button[aria-pressed="true"] { border-color: var(--green); box-shadow: 0 0 0 2px color-mix(in srgb, var(--green) 13%, transparent); }
        .ct-template-swatch { display: block; width: 33px; height: 38px; flex: 0 0 auto; border: 1px solid var(--line); border-radius: 4px; background: linear-gradient(var(--green) 0 4px, transparent 4px 10px, color-mix(in srgb, var(--ink) 16%, transparent) 10px 12px, transparent 12px 17px, color-mix(in srgb, var(--ink) 12%, transparent) 17px 19px, transparent 19px); }
        .ct-template-button span:last-child { display: flex; flex-direction: column; gap: 2px; font-size: 11px; font-weight: 700; }
        .ct-template-button small { color: var(--muted-text); font-size: 10px; font-weight: 450; }
        .ct-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 9px; padding-top: 16px; border-top: 1px solid var(--line); }
        .ct-actions .ct-hint { flex-basis: 100%; margin: 1px 0 0; }
        .ct-preview { position: sticky; top: 18px; }
        .ct-preview-paper { overflow: hidden; min-height: 540px; margin-top: 14px; border: 1px solid #e5e4e0; border-radius: 4px; color: #25302c; background: #fff; box-shadow: 0 12px 30px rgba(31, 42, 36, .07); }
        .ct-resume-paper { padding: 29px 28px; font-family: Arial, Helvetica, sans-serif; }
        .ct-resume-paper.modern { border-top: 5px solid var(--green); }
        .ct-paper-name { margin: 0; color: #18221e; font-size: 24px; line-height: 1.1; letter-spacing: -.035em; overflow-wrap: anywhere; }
        .ct-resume-paper.classic .ct-paper-name { text-align: center; font-family: Georgia, serif; }
        .ct-paper-contact { margin: 8px 0 19px; color: #58645e; font-size: 10px; line-height: 1.5; overflow-wrap: anywhere; }
        .ct-resume-paper.classic .ct-paper-contact { text-align: center; }
        .ct-paper-section { margin: 0 0 15px; }
        .ct-paper-section h4 { margin: 0 0 6px; padding-bottom: 4px; border-bottom: 1px solid #9baa9f; color: #305846; font-size: 10px; letter-spacing: .09em; text-transform: uppercase; }
        .ct-resume-paper.classic .ct-paper-section h4 { color: #25302c; border-color: #9fa7a2; }
        .ct-paper-section p { margin: 0; color: #39443e; font-size: 10px; line-height: 1.55; white-space: pre-line; overflow-wrap: anywhere; }
        .ct-paper-entry { margin: 0 0 8px; }
        .ct-paper-entry strong { display: block; margin-bottom: 2px; color: #25302c; font-size: 10px; }
        .ct-paper-entry small { display: block; margin-bottom: 3px; color: #68736e; font-size: 9px; }
        .ct-paper-empty { color: #98a19b !important; font-style: italic; }
        .ct-interview-layout { display: grid; grid-template-columns: 232px minmax(0, 1fr); gap: 17px; }
        .ct-categories { padding: 14px; }
        .ct-categories h3 { margin: 2px 0 11px; font-size: 12px; }
        .ct-category-list { display: grid; gap: 5px; }
        .ct-category { display: flex; width: 100%; align-items: center; gap: 9px; padding: 10px; border: 1px solid transparent; border-radius: 9px; color: var(--muted-text); text-align: left; background: transparent; font-size: 12px; cursor: pointer; }
        .ct-category:hover { background: var(--canvas); }
        .ct-category.active { border-color: color-mix(in srgb, var(--green) 25%, var(--line)); color: var(--green); background: var(--soft-green); font-weight: 700; }
        .ct-category em { margin-left: auto; font-size: 10px; font-style: normal; opacity: .7; }
        .ct-mock-button { width: 100%; margin-top: 14px; }
        .ct-practice { min-width: 0; padding: 20px; }
        .ct-practice-top { display: flex; justify-content: space-between; align-items: center; gap: 10px; }
        .ct-question-count { color: var(--muted-text); font-size: 11px; }
        .ct-question { margin: 17px 0 14px; color: var(--ink); font-size: clamp(18px, 2.2vw, 23px); line-height: 1.35; letter-spacing: -.02em; }
        .ct-question-nav { display: flex; align-items: center; gap: 5px; }
        .ct-answer-label { display: block; margin-bottom: 7px; color: var(--ink); font-size: 12px; font-weight: 700; }
        .ct-answer-box { min-height: 150px; resize: vertical; }
        .ct-practice-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 9px; margin-top: 12px; }
        .ct-feedback { margin-top: 17px; padding: 15px; border: 1px solid color-mix(in srgb, var(--green) 22%, var(--line)); border-radius: 12px; background: color-mix(in srgb, var(--soft-green) 40%, var(--surface)); }
        .ct-feedback h4 { display: flex; align-items: center; gap: 7px; margin: 0 0 8px; font-size: 12px; }
        .ct-markdown { color: var(--ink); font-size: 13px; line-height: 1.6; }
        .ct-markdown > :first-child { margin-top: 0; }
        .ct-markdown > :last-child { margin-bottom: 0; }
        .ct-markdown ul, .ct-markdown ol { padding-left: 20px; }
        .ct-mock-report { display: grid; gap: 10px; margin-top: 14px; }
        .ct-mock-result { padding: 12px; border: 1px solid var(--line); border-radius: 11px; background: var(--surface); }
        .ct-mock-result h4 { margin: 0 0 7px; font-size: 12px; }
        .ct-mentor-shell { max-width: 860px; margin: 0 auto; }
        .ct-privacy { display: flex; align-items: flex-start; gap: 9px; margin: -4px 0 14px; padding: 11px 13px; border: 1px solid var(--line); border-radius: 11px; color: var(--muted-text); background: var(--surface); font-size: 11px; line-height: 1.5; }
        .ct-privacy svg { flex: 0 0 auto; margin-top: 1px; color: var(--green); }
        .ct-chat { display: flex; height: min(640px, 72vh); min-height: 400px; flex-direction: column; overflow: hidden; }
        .ct-chat-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 15px 17px; border-bottom: 1px solid var(--line); }
        .ct-chat-title { display: flex; align-items: center; gap: 10px; }
        .ct-chat-title h3 { margin: 0; font-size: 13px; }
        .ct-chat-title p { margin: 3px 0 0; color: var(--muted-text); font-size: 10px; }
        .ct-chat-messages { flex: 1; overflow-y: auto; padding: 17px; }
        .ct-welcome { max-width: 560px; margin: 12px auto 18px; text-align: center; }
        .ct-welcome-icon { display: grid; width: 42px; height: 42px; margin: 0 auto 10px; place-items: center; border-radius: 14px; color: var(--green); background: var(--soft-green); }
        .ct-welcome h3 { margin: 0 0 5px; font-size: 15px; }
        .ct-welcome p { margin: 0; color: var(--muted-text); font-size: 12px; line-height: 1.5; }
        .ct-suggestions { display: flex; flex-wrap: wrap; justify-content: center; gap: 7px; margin: 14px auto 0; }
        .ct-suggestion { padding: 8px 10px; border: 1px solid var(--line); border-radius: 999px; color: var(--ink); background: var(--surface); font-size: 11px; cursor: pointer; }
        .ct-suggestion:hover { border-color: var(--green); }
        .ct-message { display: flex; align-items: flex-start; gap: 9px; max-width: 90%; margin: 0 0 14px; }
        .ct-message.user { margin-left: auto; flex-direction: row-reverse; }
        .ct-message-avatar { display: grid; width: 28px; height: 28px; flex: 0 0 auto; place-items: center; border-radius: 9px; color: var(--green); background: var(--soft-green); }
        .ct-message.user .ct-message-avatar { color: #fff; background: var(--green); }
        .ct-message-body { min-width: 0; padding: 10px 12px; border: 1px solid var(--line); border-radius: 4px 12px 12px 12px; background: var(--canvas); font-size: 12px; line-height: 1.55; overflow-wrap: anywhere; }
        .ct-message.user .ct-message-body { border-color: color-mix(in srgb, var(--green) 22%, var(--line)); border-radius: 12px 4px 12px 12px; background: var(--soft-green); }
        .ct-message-body p { margin: 0 0 8px; }
        .ct-message-body p:last-child { margin-bottom: 0; }
        .ct-typing { display: inline-flex; align-items: center; gap: 7px; color: var(--muted-text); font-size: 11px; }
        .ct-chat-compose { padding: 12px 15px 14px; border-top: 1px solid var(--line); }
        .ct-chat-form { display: flex; align-items: flex-end; gap: 8px; }
        .ct-chat-input { min-height: 43px; max-height: 130px; resize: vertical; }
        .ct-chat-footer { margin: 7px 0 0; color: var(--muted-text); font-size: 10px; }
        .ct-spin { animation: ct-spin 1s linear infinite; }
        @keyframes ct-spin { to { transform: rotate(360deg); } }
        @media (max-width: 900px) { .ct-resume-grid { grid-template-columns: 1fr; } .ct-preview { position: static; } .ct-preview-paper { min-height: 400px; } }
        @media (max-width: 680px) { .ct-heading { margin-bottom: 14px; } .ct-editor, .ct-preview, .ct-practice { padding: 15px; } .ct-interview-layout { grid-template-columns: 1fr; } .ct-categories { padding: 12px; } .ct-category-list { grid-template-columns: repeat(2, minmax(0, 1fr)); } .ct-category { padding: 8px; font-size: 11px; } .ct-mock-button { margin-top: 10px; } .ct-chat { min-height: 440px; height: 68vh; } .ct-message { max-width: 100%; } }
        @media (max-width: 450px) { .ct-fields, .ct-field-grid { grid-template-columns: 1fr; } .ct-field-full { grid-column: auto; } .ct-template-row { grid-template-columns: 1fr 1fr; } .ct-heading-icon { width: 38px; height: 38px; } .ct-actions .btn { flex: 1; } .ct-preview-paper { min-height: 350px; } .ct-resume-paper { padding: 23px 20px; } .ct-chat-head { padding: 12px; } .ct-chat-messages { padding: 12px; } .ct-chat-compose { padding: 10px; } }
      `}</style>

      {kind === "resume" && (
        <>
          <div className="ct-heading">
            <div>
              <div className="eyebrow">Career toolkit · 01</div>
              <h2>Build your resume</h2>
              <p>
                Shape a clear, ATS-friendly resume, then review it live or
                download a print-ready PDF.
              </p>
            </div>
            <div className="ct-heading-icon">
              <FileText size={20} />
            </div>
          </div>
          <div className="ct-resume-grid">
            <section className="panel ct-editor" aria-label="Resume editor">
              <div className="ct-editor-head">
                <div>
                  <h3>Resume details</h3>
                  <p>Only include details you can stand behind.</p>
                </div>
                <span className="badge">
                  <ShieldCheck size={13} /> ATS-friendly
                </span>
              </div>
              <div className="ct-form-section">
                <h3>Contact</h3>
                <div className="ct-fields">
                  <label className="ct-field">
                    <span>
                      Name <b aria-hidden="true">*</b>
                    </span>
                    <input
                      className="input"
                      value={draft.name}
                      onChange={event => setField("name", event.target.value)}
                      placeholder="Your name"
                      autoComplete="name"
                    />
                  </label>
                  <label className="ct-field">
                    <span>
                      Email <b aria-hidden="true">*</b>
                    </span>
                    <input
                      className="input"
                      type="email"
                      value={draft.email}
                      onChange={event => setField("email", event.target.value)}
                      placeholder="you@example.com"
                      autoComplete="email"
                    />
                  </label>
                  <label className="ct-field">
                    <span>Phone</span>
                    <input
                      className="input"
                      value={draft.phone}
                      onChange={event => setField("phone", event.target.value)}
                      placeholder="Phone number"
                      autoComplete="tel"
                    />
                  </label>
                  <label className="ct-field">
                    <span>Location</span>
                    <input
                      className="input"
                      value={draft.location}
                      onChange={event =>
                        setField("location", event.target.value)
                      }
                      placeholder="City, region"
                      autoComplete="address-level2"
                    />
                  </label>
                  <label className="ct-field ct-field-full">
                    <span>LinkedIn or portfolio</span>
                    <input
                      className="input"
                      value={draft.linkedin}
                      onChange={event =>
                        setField("linkedin", event.target.value)
                      }
                      placeholder="linkedin.com/in/… or portfolio URL"
                    />
                  </label>
                </div>
              </div>
              <div className="ct-form-section">
                <h3>Professional summary</h3>
                <label className="ct-field" style={{ marginTop: 10 }}>
                  <span>
                    Briefly introduce your relevant strengths and direction
                  </span>
                  <textarea
                    className="input ct-textarea ct-summary-textarea"
                    value={draft.summary}
                    onChange={event => setField("summary", event.target.value)}
                    placeholder="Write a concise summary based on your real experience and goals."
                    rows={4}
                  />
                </label>
                <div className="ct-ai-row">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => void requestSummary()}
                    disabled={summaryLoading}
                  >
                    <Sparkles size={15} />{" "}
                    {summaryLoading ? "Drafting…" : "Draft with AI"}
                  </button>
                  <span className="ct-hint">
                    AI drafts from the details here; check every claim.
                  </span>
                </div>
                {summaryLoading && (
                  <div
                    className="ct-hint"
                    role="status"
                    style={{ marginTop: 7 }}
                  >
                    <LoaderCircle size={13} className="ct-spin" /> Asking AI for
                    a summary…
                  </div>
                )}
                {summaryError && (
                  <div
                    className="ct-inline-error"
                    role="alert"
                    style={{ marginTop: 7 }}
                  >
                    {summaryError}{" "}
                    <button
                      className="ct-text-button"
                      type="button"
                      onClick={() => void requestSummary()}
                      disabled={summaryLoading}
                    >
                      Retry
                    </button>
                  </div>
                )}
              </div>
              <div className="ct-form-section">
                <h3>Education & skills</h3>
                <div className="ct-fields">
                  <label className="ct-field ct-field-full">
                    <span>Education</span>
                    <textarea
                      className="input ct-textarea"
                      value={draft.education}
                      onChange={event =>
                        setField("education", event.target.value)
                      }
                      placeholder="Degree or qualification, institution, and dates"
                      rows={3}
                    />
                  </label>
                  <label className="ct-field ct-field-full">
                    <span>
                      Skills <small>(separate with commas)</small>
                    </span>
                    <textarea
                      className="input ct-textarea"
                      value={draft.skills}
                      onChange={event => setField("skills", event.target.value)}
                      placeholder="Skills you can demonstrate"
                      rows={2}
                    />
                  </label>
                </div>
                <div className="ct-ai-row">
                  <button
                    className="btn btn-secondary"
                    type="button"
                    disabled={skillsAdviceLoading}
                    onClick={() => void requestSkillsAdvice()}
                  >
                    <Sparkles size={14} />
                    {skillsAdviceLoading
                      ? "Thinking…"
                      : "Get skill suggestions"}
                  </button>
                  <span className="ct-hint">
                    Only add skills you can demonstrate.
                  </span>
                </div>
                {skillsAdvice && (
                  <div className="ct-feedback ct-markdown">
                    <Streamdown>{skillsAdvice}</Streamdown>
                  </div>
                )}
                {skillsAdviceError && (
                  <div className="ct-inline-error" role="alert">
                    {skillsAdviceError}
                    <button
                      className="ct-text-button"
                      type="button"
                      onClick={() => void requestSkillsAdvice()}
                      disabled={skillsAdviceLoading}
                    >
                      Retry
                    </button>
                  </div>
                )}
              </div>
              <EntryEditor
                title="Experience"
                entries={draft.experience}
                kind="experience"
                onAdd={() =>
                  setDraft(current => ({
                    ...current,
                    experience: [...current.experience, blankEntry()],
                  }))
                }
                onRemove={index =>
                  setDraft(current => ({
                    ...current,
                    experience: current.experience.filter(
                      (_, i) => i !== index
                    ),
                  }))
                }
                onChange={updateExperience}
              />
              <EntryEditor
                title="Projects"
                entries={draft.projects}
                kind="project"
                onAdd={() =>
                  setDraft(current => ({
                    ...current,
                    projects: [...current.projects, blankEntry()],
                  }))
                }
                onRemove={index =>
                  setDraft(current => ({
                    ...current,
                    projects: current.projects.filter((_, i) => i !== index),
                  }))
                }
                onChange={updateProject}
                onImprove={improveProject}
                improvingIndex={projectImprovingIndex}
                improveErrors={projectImproveErrors}
              />
              <div className="ct-edit-section">
                <div className="ct-section-title-row">
                  <h3>Choose a template</h3>
                  <span className="ct-hint">Simple, readable layouts</span>
                </div>
                <div className="ct-template-row">
                  <button
                    type="button"
                    className="ct-template-button"
                    aria-pressed={template === "classic"}
                    onClick={() => setTemplate("classic")}
                  >
                    <i className="ct-template-swatch" />
                    <span>
                      Classic<small>Centered, traditional</small>
                    </span>
                  </button>
                  <button
                    type="button"
                    className="ct-template-button"
                    aria-pressed={template === "modern"}
                    onClick={() => setTemplate("modern")}
                  >
                    <i className="ct-template-swatch" />
                    <span>
                      Modern<small>Clean accent header</small>
                    </span>
                  </button>
                </div>
              </div>
              <div className="ct-actions">
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => void saveResume()}
                  disabled={resumeSaving}
                >
                  {resumeSaving ? (
                    <LoaderCircle size={15} className="ct-spin" />
                  ) : (
                    <Check size={15} />
                  )}{" "}
                  {resumeSaving ? "Saving…" : "Save resume"}
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={downloadResume}
                >
                  <Download size={15} /> Download PDF
                </button>
                {resumeHasNonAscii(draft) && (
                  <>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={printUnicodeResume}
                    >
                      <FileText size={15} /> Print / Save as PDF (Unicode)
                    </button>
                    <p className="ct-hint">
                      Some characters need Unicode fonts; use browser print to
                      preserve them. The direct PDF download is ASCII-only.
                    </p>
                  </>
                )}
                {resumeAttempted && !resumeIsValid && (
                  <p className="ct-hint" role="alert">
                    {resumeValidation}
                  </p>
                )}
                {resumeStatus && (
                  <span className="ct-inline-success" role="status">
                    <Check size={14} /> {resumeStatus}
                  </span>
                )}
                {resumeError && (
                  <p className="ct-inline-error" role="alert">
                    {resumeError}
                  </p>
                )}
                <p className="ct-hint">
                  {STORAGE_LABEL} Fields marked * are required to save or
                  download.
                </p>
              </div>
            </section>
            <aside
              className="panel ct-preview"
              aria-label="Live resume preview"
            >
              <div className="ct-preview-head">
                <div>
                  <h3>Live preview</h3>
                  <p>
                    Updates as you edit ·{" "}
                    {template === "classic" ? "Classic" : "Modern"} template
                  </p>
                </div>
                <span className="badge">
                  <Check size={12} /> ATS readable
                </span>
              </div>
              <div className={`ct-preview-paper ct-resume-paper ${template}`}>
                <h1 className="ct-paper-name">
                  {draft.name.trim() || "Your name"}
                </h1>
                <p
                  className={`ct-paper-contact ${![draft.email, draft.phone, draft.location, draft.linkedin].some(value => value.trim()) ? "ct-paper-empty" : ""}`}
                >
                  {[draft.email, draft.phone, draft.location, draft.linkedin]
                    .map(part => part.trim())
                    .filter(Boolean)
                    .join("  ·  ") || "Email · Phone · Location · LinkedIn"}
                </p>
                <div className="ct-paper-section">
                  <h4>Professional summary</h4>
                  <p className={!draft.summary.trim() ? "ct-paper-empty" : ""}>
                    {draft.summary.trim() || "Your summary will appear here."}
                  </p>
                </div>
                <div className="ct-paper-section">
                  <h4>Education</h4>
                  <p
                    className={!draft.education.trim() ? "ct-paper-empty" : ""}
                  >
                    {draft.education.trim() || "Add your education details."}
                  </p>
                </div>
                <div className="ct-paper-section">
                  <h4>Skills</h4>
                  <p className={!draft.skills.trim() ? "ct-paper-empty" : ""}>
                    {draft.skills
                      .split(/[\n,]/)
                      .map(skill => skill.trim())
                      .filter(Boolean)
                      .join("  ·  ") || "Add skills you can demonstrate."}
                  </p>
                </div>
                <div className="ct-paper-section">
                  <h4>Experience</h4>
                  {draft.experience.filter(entry =>
                    Object.values(entry).some(value => value.trim())
                  ).length ? (
                    draft.experience
                      .filter(entry =>
                        Object.values(entry).some(value => value.trim())
                      )
                      .map((entry, i) => (
                        <div className="ct-paper-entry" key={i}>
                          <strong>
                            {[entry.title, entry.organization]
                              .filter(Boolean)
                              .join(" · ")}
                          </strong>
                          {entry.dates && <small>{entry.dates}</small>}
                          {entry.details && <p>{entry.details}</p>}
                        </div>
                      ))
                  ) : (
                    <p className="ct-paper-empty">
                      Add relevant experience when ready.
                    </p>
                  )}
                </div>
                <div className="ct-paper-section">
                  <h4>Projects</h4>
                  {draft.projects.filter(entry =>
                    Object.values(entry).some(value => value.trim())
                  ).length ? (
                    draft.projects
                      .filter(entry =>
                        Object.values(entry).some(value => value.trim())
                      )
                      .map((entry, i) => (
                        <div className="ct-paper-entry" key={i}>
                          <strong>
                            {[entry.title, entry.organization]
                              .filter(Boolean)
                              .join(" · ")}
                          </strong>
                          {entry.dates && <small>{entry.dates}</small>}
                          {entry.details && <p>{entry.details}</p>}
                        </div>
                      ))
                  ) : (
                    <p className="ct-paper-empty">
                      Add projects that support your goals.
                    </p>
                  )}
                </div>
              </div>
            </aside>
          </div>
        </>
      )}

      {kind === "interview" && (
        <>
          <div className="ct-heading">
            <div>
              <div className="eyebrow">Career toolkit · 02</div>
              <h2>Practice with purpose</h2>
              <p>
                Choose a question set, rehearse your response, and get specific
                feedback from your AI coach.
              </p>
            </div>
            <div className="ct-heading-icon">
              <Mic size={20} />
            </div>
          </div>
          <div className="ct-interview-layout">
            <aside className="panel ct-categories">
              <h3>Practice category</h3>
              <div
                className="ct-category-list"
                role="tablist"
                aria-label="Interview practice category"
              >
                {(Object.keys(categoryLabels) as InterviewCategory[]).map(
                  category => {
                    const Icon = categoryIcons[category];
                    return (
                      <button
                        type="button"
                        role="tab"
                        aria-selected={interviewCategory === category}
                        className={`ct-category ${interviewCategory === category ? "active" : ""}`}
                        key={category}
                        onClick={() => changeCategory(category)}
                      >
                        <Icon size={15} />
                        <span>{categoryLabels[category]}</span>
                        <em>{questionSets[category].length}</em>
                      </button>
                    );
                  }
                )}
              </div>
              <button
                type="button"
                className="btn btn-secondary ct-mock-button"
                onClick={startMock}
              >
                <Mic size={15} />{" "}
                {mockQuestions
                  ? "Restart 3-question mock"
                  : "Start 3-question mock"}
              </button>
              <p className="ct-hint" style={{ margin: "9px 2px 0" }}>
                Answer each prompt, get AI feedback, then move on to the next.
              </p>
            </aside>
            <section
              className="panel ct-practice"
              aria-label="Interview question practice"
            >
              {mockCompleted ? (
                <>
                  <div className="ct-practice-top">
                    <span className="badge">
                      <Check size={13} /> Mock interview complete
                    </span>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={startMock}
                    >
                      <RotateCcw size={14} /> Try another
                    </button>
                  </div>
                  <h3 className="ct-question" style={{ fontSize: 19 }}>
                    Your feedback, question by question
                  </h3>
                  <div className="ct-mock-report">
                    {mockFeedback.map((feedback, index) => (
                      <article className="ct-mock-result" key={index}>
                        <h4>
                          Question {index + 1} ·{" "}
                          {questionSets[interviewCategory][index]}
                        </h4>
                        <div className="ct-markdown">
                          <Streamdown>{feedback}</Streamdown>
                        </div>
                      </article>
                    ))}
                  </div>
                </>
              ) : (
                <>
                  <div className="ct-practice-top">
                    <span className="badge">
                      {mockQuestions
                        ? `Mock interview · Question ${mockIndex + 1} of 3`
                        : categoryLabels[interviewCategory]}
                    </span>
                    {!mockQuestions && (
                      <div className="ct-question-nav">
                        <button
                          type="button"
                          className="ct-icon-button"
                          aria-label="Previous question"
                          onClick={() => switchQuestion(-1)}
                        >
                          <ChevronLeft size={17} />
                        </button>
                        <span className="ct-question-count">
                          {questionIndex + 1} /{" "}
                          {questionSets[interviewCategory].length}
                        </span>
                        <button
                          type="button"
                          className="ct-icon-button"
                          aria-label="Next question"
                          onClick={() => switchQuestion(1)}
                        >
                          <ChevronRight size={17} />
                        </button>
                      </div>
                    )}
                  </div>
                  <h3 className="ct-question">{currentQuestion}</h3>
                  <label
                    className="ct-answer-label"
                    htmlFor="ct-interview-answer"
                  >
                    Your answer
                  </label>
                  <textarea
                    id="ct-interview-answer"
                    className="input ct-answer-box"
                    value={interviewAnswer}
                    onChange={event => setInterviewAnswer(event.target.value)}
                    placeholder="Structure your response, add relevant detail, and be yourself…"
                    rows={6}
                  />
                  <div className="ct-practice-actions">
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => void requestInterviewFeedback()}
                      disabled={interviewLoading || !interviewAnswer.trim()}
                    >
                      <Sparkles size={15} />{" "}
                      {interviewLoading
                        ? "Reviewing…"
                        : interviewFeedback
                          ? "Get new feedback"
                          : "Get AI feedback"}
                    </button>
                    {mockQuestions && interviewFeedback && (
                      <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={advanceMock}
                      >
                        {" "}
                        {mockIndex === 2
                          ? "Finish mock"
                          : "Next mock question"}{" "}
                        <ArrowRight size={14} />
                      </button>
                    )}
                    {mockQuestions && (
                      <button
                        type="button"
                        className="ct-text-button"
                        onClick={startMock}
                      >
                        <RotateCcw size={14} /> Restart mock
                      </button>
                    )}
                    {interviewLoading && (
                      <span className="ct-hint" role="status">
                        <LoaderCircle size={13} className="ct-spin" /> Asking
                        your AI coach…
                      </span>
                    )}
                  </div>
                  {interviewError && (
                    <div
                      className="ct-inline-error"
                      role="alert"
                      style={{ marginTop: 12 }}
                    >
                      {interviewError}{" "}
                      <button
                        className="ct-text-button"
                        type="button"
                        onClick={() => void requestInterviewFeedback()}
                        disabled={interviewLoading || !interviewAnswer.trim()}
                      >
                        Retry
                      </button>
                    </div>
                  )}
                  {interviewFeedback && (
                    <div className="ct-feedback">
                      <h4>
                        <Sparkles size={15} /> Coach feedback
                      </h4>
                      <div className="ct-markdown">
                        <Streamdown>{interviewFeedback}</Streamdown>
                      </div>
                    </div>
                  )}
                  {!interviewFeedback && !interviewError && (
                    <p className="ct-hint" style={{ marginTop: 15 }}>
                      Your answer is only sent to the AI coach when you request
                      feedback. Specific examples help the coach give useful
                      suggestions.
                    </p>
                  )}
                </>
              )}
            </section>
          </div>
        </>
      )}

      {kind === "mentor" && (
        <div className="ct-mentor-shell">
          <div className="ct-heading">
            <div>
              <div className="eyebrow">Career toolkit · 03</div>
              <h2>A mentor in your corner</h2>
              <p>
                Talk through a career decision, plan a next step, or get help
                making sense of an opportunity.
              </p>
            </div>
            <div className="ct-heading-icon">
              <MessageCircle size={20} />
            </div>
          </div>
          <div className="ct-privacy">
            <ShieldCheck size={16} />
            <span>
              <strong>AI & privacy:</strong> Replies are generated by AI and can
              be mistaken—use your judgment. Messages you send, along with the
              profile context above, are shared with the AI service to respond.
              Avoid passwords, financial details, or other sensitive personal
              information.
            </span>
          </div>
          <section className="panel ct-chat" aria-label="Career mentor chat">
            <div className="ct-chat-head">
              <div className="ct-chat-title">
                <div
                  className="ct-heading-icon"
                  style={{ width: 35, height: 35 }}
                >
                  <BookOpen size={17} />
                </div>
                <div>
                  <h3>Career mentor</h3>
                  <p>Practical guidance, one conversation at a time</p>
                </div>
              </div>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={startNewMentorChat}
                disabled={!mentorMessages.length && !mentorInput}
              >
                <RotateCcw size={14} /> New chat
              </button>
            </div>
            <div className="ct-chat-messages" aria-live="polite">
              {mentorMessages.length === 0 ? (
                <div className="ct-welcome">
                  <div className="ct-welcome-icon">
                    <Sparkles size={19} />
                  </div>
                  <h3>What would you like to work through?</h3>
                  <p>
                    Ask for a plan, practice a conversation, or explore possible
                    next steps. Share only what you are comfortable sending to
                    an AI service.
                  </p>
                  <div className="ct-suggestions">
                    {[
                      "Help me make a practical career-change plan",
                      "How can I describe my strengths in an interview?",
                      "What questions should I ask before accepting an offer?",
                    ].map(suggestion => (
                      <button
                        className="ct-suggestion"
                        type="button"
                        key={suggestion}
                        onClick={() => setMentorInput(suggestion)}
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                mentorMessages.map((message, index) => (
                  <div
                    className={`ct-message ${message.role}`}
                    key={`${message.role}-${index}`}
                  >
                    <div className="ct-message-avatar">
                      {message.role === "user" ? (
                        <UserRound size={14} />
                      ) : (
                        <Sparkles size={14} />
                      )}
                    </div>
                    <div className="ct-message-body">
                      {message.role === "assistant" ? (
                        <Streamdown>{message.content}</Streamdown>
                      ) : (
                        message.content
                      )}
                    </div>
                  </div>
                ))
              )}
              {mentorLoading && (
                <div className="ct-message">
                  <div className="ct-message-avatar">
                    <Sparkles size={14} />
                  </div>
                  <div className="ct-message-body">
                    <span className="ct-typing">
                      <LoaderCircle size={13} className="ct-spin" /> Your mentor
                      is thinking…
                    </span>
                  </div>
                </div>
              )}
              {mentorError && (
                <div className="ct-inline-error" role="alert">
                  {mentorError}{" "}
                  <button
                    className="ct-text-button"
                    type="button"
                    onClick={() => void askMentor(retryMentorMessage)}
                    disabled={mentorLoading}
                  >
                    <RotateCcw size={13} /> Retry
                  </button>
                </div>
              )}
            </div>
            <div className="ct-chat-compose">
              <form className="ct-chat-form" onSubmit={submitMentorMessage}>
                <textarea
                  className="input ct-chat-input"
                  value={mentorInput}
                  onChange={event => setMentorInput(event.target.value)}
                  placeholder="Write a message to your mentor…"
                  aria-label="Message your career mentor"
                  rows={1}
                  disabled={mentorLoading}
                  onKeyDown={event => {
                    if (event.key === "Enter" && !event.shiftKey) {
                      event.preventDefault();
                      event.currentTarget.form?.requestSubmit();
                    }
                  }}
                />
                <button
                  type="submit"
                  className="btn btn-primary"
                  aria-label="Send message"
                  disabled={mentorLoading || !mentorInput.trim()}
                >
                  <Send size={15} /> Send
                </button>
              </form>
              <p className="ct-chat-footer">
                Press Enter to send · Shift + Enter for a new line
              </p>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
