import {
  ArrowUpRight,
  BarChart3,
  Bookmark,
  BookOpen,
  Briefcase,
  Check,
  Clock3,
  Code2,
  Compass,
  ExternalLink,
  Github,
  Lightbulb,
  Layers,
  Laptop,
  Palette,
  Rocket,
  Search,
  ShieldCheck,
  Sparkles,
  Target,
  X,
  type LucideIcon,
} from "lucide-react";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";

type ResourceKind = "learn" | "projects" | "hackathons" | "internships" | "jobs";

type Resource = {
  id: string;
  title: string;
  organization: string;
  category: string;
  summary: string;
  description: string;
  format: string;
  icon: LucideIcon;
  cover: string;
  href?: string;
  sourceNote?: string;
  tags: string[];
  plan?: string[];
  directory?: boolean;
};

export type Submission = {
  resourceId: string;
  url: string;
  submittedAt: string;
};

type ResourcesViewProps = {
  kind: ResourceKind;
  onSave: (id: string) => void;
  saved: string[];
  onComplete: (id: string) => void;
  completed: string[];
  search?: string;
  embedded?: boolean;
  projectSubmissions?: Submission[];
  onProjectSubmissionsChange?: (items: Submission[]) => void;
};

const submissionStorageKey = "pathpilot:project-submissions:v1";

const resources: Record<ResourceKind, Resource[]> = {
  learn: [
    {
      id: "learn-freecodecamp-responsive-web-design",
      title: "Responsive Web Design",
      organization: "freeCodeCamp",
      category: "Frontend",
      summary: "Learn modern HTML and CSS by building responsive, accessible projects.",
      description:
        "A hands-on path through page structure, layout, responsive patterns, and accessible interfaces. Work through the lessons and build the included projects at your own pace.",
      format: "Free curriculum · self-paced",
      icon: Code2,
      cover: "mint",
      href: "https://www.freecodecamp.org/learn/responsive-web-design-v9",
      sourceNote: "Course and destination supplied as a verified official source.",
      tags: ["HTML", "CSS", "Accessibility", "Responsive design"],
    },
    {
      id: "learn-harvard-cs50",
      title: "CS50: Introduction to Computer Science",
      organization: "Harvard University",
      category: "Computer science",
      summary: "Build a broad foundation in computational thinking and programming.",
      description:
        "A self-paced introduction to computer science and programming concepts. The course can be audited for free; a paid certificate is optional.",
      format: "Free audit · optional paid certificate",
      icon: Laptop,
      cover: "forest",
      href: "https://pll.harvard.edu/course/cs50-introduction-computer-science",
      sourceNote: "Course and destination supplied as a verified official source.",
      tags: ["Programming", "Algorithms", "Foundations"],
    },
    {
      id: "learn-mdn-web",
      title: "Learn web development",
      organization: "MDN Web Docs",
      category: "Frontend",
      summary: "Use structured guides to grow practical HTML, CSS, and JavaScript skills.",
      description:
        "A learning hub for core web platform concepts, from getting started through more advanced frontend topics. Follow the modules that fit your current level.",
      format: "Learning hub · browse lessons",
      icon: BookOpen,
      cover: "sand",
      href: "https://developer.mozilla.org/en-US/docs/Learn_web_development",
      sourceNote: "Learning-hub discovery link; check the destination for current content.",
      tags: ["HTML", "CSS", "JavaScript", "Web platform"],
    },
    {
      id: "learn-github-skills",
      title: "GitHub Skills",
      organization: "GitHub",
      category: "Developer workflow",
      summary: "Practice collaboration workflows with short, hands-on GitHub courses.",
      description:
        "Explore guided, practical exercises around GitHub workflows. A useful companion to a project-based learning plan, especially for version control and collaboration.",
      format: "Interactive learning hub",
      icon: Github,
      cover: "lilac",
      href: "https://skills.github.com/",
      sourceNote: "Learning-hub discovery link; check the destination for current content.",
      tags: ["Git", "GitHub", "Collaboration"],
    },
    {
      id: "learn-kaggle",
      title: "Kaggle Learn",
      organization: "Kaggle",
      category: "Data & AI",
      summary: "Explore compact lessons across data, machine learning, and analytics.",
      description:
        "A collection of short learning paths that can help you get started with data analysis and machine learning concepts. Pair a lesson with a small, reproducible notebook project.",
      format: "Learning hub · browse lessons",
      icon: BarChart3,
      cover: "blue",
      href: "https://www.kaggle.com/learn",
      sourceNote: "Learning-hub discovery link; check the destination for current content.",
      tags: ["Python", "Data", "Machine learning"],
    },
    {
      id: "learn-figma",
      title: "Figma Learn",
      organization: "Figma",
      category: "Product design",
      summary: "Build familiarity with interface design, prototyping, and collaboration.",
      description:
        "Explore learning material for digital product design and Figma workflows. Apply a lesson by creating a small wireframe, component set, or clickable prototype.",
      format: "Learning hub · browse resources",
      icon: Palette,
      cover: "rose",
      href: "https://www.figma.com/resource-library/",
      sourceNote: "Learning-hub discovery link; check the destination for current content.",
      tags: ["UI design", "Prototyping", "Design systems"],
    },
    {
      id: "learn-google-skillshop",
      title: "Google Skillshop",
      organization: "Google",
      category: "Marketing",
      summary: "Explore training in digital marketing and Google product skills.",
      description:
        "Use the learning portal to explore training aligned to digital marketing and Google tools. Review the course catalog to choose a path relevant to your goals.",
      format: "Learning hub · explore training",
      icon: Target,
      cover: "gold",
      href: "https://skillshop.withgoogle.com/",
      sourceNote: "Learning-hub discovery link; check the destination for current content.",
      tags: ["Digital marketing", "Analytics", "Ads"],
    },
  ],
  projects: [
    {
      id: "project-portfolio",
      title: "A portfolio that tells your story",
      organization: "Recommended project brief",
      category: "Web development",
      summary: "Create a clear, accessible portfolio with a few thoughtful case studies.",
      description:
        "Design and build a personal site that helps someone understand what you can do, how you approach problems, and where to see your work. Keep the scope small and make every section useful.",
      format: "Suggested build · web",
      icon: Laptop,
      cover: "mint",
      tags: ["Frontend", "Accessibility", "Writing"],
      plan: [
        "Choose a primary audience and write a one-sentence goal for the site.",
        "Sketch the home page and one project case study before coding.",
        "Build responsive navigation, semantic page structure, and accessible color contrast.",
        "Add two or three case studies with your role, decisions, and outcomes clearly separated.",
        "Test keyboard navigation and mobile layouts, then publish and ask for feedback.",
      ],
    },
    {
      id: "project-data-dashboard",
      title: "A question-led data dashboard",
      organization: "Recommended project brief",
      category: "Data & AI",
      summary: "Turn a public dataset into a small dashboard that answers one real question.",
      description:
        "Pick a dataset you can cite, formulate a question, and build a transparent analysis. Make assumptions visible and avoid implying that correlation proves causation.",
      format: "Suggested build · data",
      icon: BarChart3,
      cover: "blue",
      tags: ["Data analysis", "Visualization", "Python or SQL"],
      plan: [
        "Choose a public dataset and record its source, license, and limitations.",
        "Write one specific question before exploring the data.",
        "Clean the fields you need and document any exclusions or assumptions.",
        "Create a small set of readable charts that directly address the question.",
        "Add a short interpretation, caveats, and reproducible setup instructions.",
      ],
    },
    {
      id: "project-design-system",
      title: "A tiny design system for a real workflow",
      organization: "Recommended project brief",
      category: "Product design",
      summary: "Map a user journey and prototype a focused set of reusable interface patterns.",
      description:
        "Choose a simple workflow—such as booking, tracking, or onboarding—and design a small system around its key steps. Make the prototype understandable without a live product or client.",
      format: "Suggested build · design",
      icon: Palette,
      cover: "rose",
      tags: ["UX research", "UI design", "Prototyping"],
      plan: [
        "Describe the user and the task they are trying to complete.",
        "Map the current assumptions and identify the most important friction point.",
        "Sketch the journey and create a low-fidelity flow before polishing visuals.",
        "Define a handful of accessible, reusable components and interaction states.",
        "Share the prototype with a peer, note feedback, and explain what you changed.",
      ],
    },
    {
      id: "project-marketing-campaign",
      title: "A measurable launch campaign concept",
      organization: "Recommended project brief",
      category: "Marketing",
      summary: "Plan a small campaign with a clear audience, message, and measurement plan.",
      description:
        "Create a portfolio-ready campaign concept for a fictional or public-interest product. Treat it as a learning exercise, not a client engagement, and state your assumptions clearly.",
      format: "Suggested build · marketing",
      icon: Target,
      cover: "gold",
      tags: ["Content", "Analytics", "Strategy"],
      plan: [
        "Define the audience, problem, and single campaign objective.",
        "Write a message hierarchy and draft one example asset for a selected channel.",
        "Choose a small set of measurable indicators and explain why they matter.",
        "Create a simple measurement plan, including what the data cannot tell you.",
        "Present the concept, assumptions, and next experiment in a concise case study.",
      ],
    },
    {
      id: "project-security-checklist",
      title: "A practical security review checklist",
      organization: "Recommended project brief",
      category: "Cybersecurity",
      summary: "Document a safe, defensive review checklist for a demo application.",
      description:
        "Build a defensive learning artifact around a toy app or your own test environment. Keep all testing authorized and focus the deliverable on prevention, documentation, and remediation.",
      format: "Suggested build · security",
      icon: ShieldCheck,
      cover: "forest",
      tags: ["Security", "Documentation", "Risk"],
      plan: [
        "Define the toy environment and explicitly limit the scope to systems you control.",
        "List basic risks for authentication, data handling, dependencies, and access.",
        "Turn each risk into a safe review question with a clear expected control.",
        "Prioritize findings by impact and likelihood without publishing secrets.",
        "Write practical remediation notes and a short reflection on remaining unknowns.",
      ],
    },
    {
      id: "project-automation-tool",
      title: "A small workflow automation tool",
      organization: "Recommended project brief",
      category: "Cloud & automation",
      summary: "Automate a repetitive personal workflow and document its guardrails.",
      description:
        "Identify a routine task and build a small tool that makes it easier. Include sensible input validation, clear error handling, and a README that explains its limits.",
      format: "Suggested build · software",
      icon: Layers,
      cover: "lilac",
      tags: ["APIs", "Automation", "Reliability"],
      plan: [
        "Describe the manual workflow and the one part worth automating.",
        "Define inputs, outputs, permissions, and failure cases before coding.",
        "Build the smallest useful version and keep secrets out of source control.",
        "Add validation and visible feedback for successful and failed runs.",
        "Document setup, limits, and a safe way for another person to try it.",
      ],
    },
  ],
  hackathons: [
    {
      id: "directory-devpost",
      title: "Devpost hackathon directory",
      organization: "Devpost",
      category: "Project showcases",
      summary: "Browse hackathon pages and project showcases; confirm event details at the source.",
      description:
        "A discovery destination for hackathon-related pages and project showcases. Availability, eligibility, format, and dates vary by event; check each organizer's current page before making plans.",
      format: "Source directory · check current listings",
      icon: Rocket,
      cover: "mint",
      href: "https://devpost.com/hackathons",
      sourceNote: "Discovery link only—not a verified open event or listing.",
      tags: ["Hackathons", "Build teams", "Showcase"],
      directory: true,
    },
    {
      id: "directory-mlh",
      title: "MLH event calendar",
      organization: "Major League Hacking",
      category: "Student & community",
      summary: "Explore the organizer's event calendar and check the latest participation details.",
      description:
        "Use this calendar as a starting point for discovering events. Current dates, registration status, participant eligibility, and event format must be checked with the organizer.",
      format: "Source directory · check current listings",
      icon: Compass,
      cover: "forest",
      href: "https://mlh.io/seasons/2026/events",
      sourceNote: "Discovery link only—not a verified open event or listing.",
      tags: ["Student events", "Community", "Calendar"],
      directory: true,
    },
    {
      id: "directory-unstop-hackathons",
      title: "Unstop hackathon discovery",
      organization: "Unstop",
      category: "Challenges & competitions",
      summary: "Search the platform for hackathon opportunities and verify each organizer's terms.",
      description:
        "A place to discover challenges and competitions. Listings can change; review the organizer, eligibility, timeline, and participation terms on the live page.",
      format: "Source directory · check current listings",
      icon: Lightbulb,
      cover: "gold",
      href: "https://unstop.com/hackathons",
      sourceNote: "Discovery link only—not a verified open event or listing.",
      tags: ["Challenges", "Competitions", "Teams"],
      directory: true,
    },
  ],
  internships: [
    {
      id: "directory-internshala",
      title: "Internship discovery on Internshala",
      organization: "Internshala",
      category: "Internship search",
      summary: "Browse internship listings and confirm role details, dates, and eligibility directly.",
      description:
        "Use the platform to discover potential internships across disciplines. This is a search destination, not an endorsement of any listing; verify the employer and current details before applying.",
      format: "Source directory · check current listings",
      icon: Briefcase,
      cover: "mint",
      href: "https://internshala.com/internships/",
      sourceNote: "Discovery link only—not a verified open role or listing.",
      tags: ["Internships", "Early career", "Search"],
      directory: true,
    },
    {
      id: "directory-linkedin-internships",
      title: "Internship search on LinkedIn",
      organization: "LinkedIn Jobs",
      category: "Professional network",
      summary: "Search for internships and review company and role information on the live listing.",
      description:
        "A search destination for internship roles. Search results and availability change; inspect the employer, responsibilities, location, and application details on each listing.",
      format: "Source directory · check current listings",
      icon: Compass,
      cover: "blue",
      href: "https://www.linkedin.com/jobs/search/?keywords=internship",
      sourceNote: "Discovery link only—not a verified open role or listing.",
      tags: ["Internships", "Professional network", "Search"],
      directory: true,
    },
    {
      id: "directory-wellfound-internships",
      title: "Startup role discovery on Wellfound",
      organization: "Wellfound",
      category: "Startup roles",
      summary: "Explore startup opportunities and check each listing for role type and current status.",
      description:
        "A discovery destination for startup roles, which may include different role types. Confirm whether a listing is an internship, its requirements, and whether applications are still open.",
      format: "Source directory · check current listings",
      icon: Rocket,
      cover: "rose",
      href: "https://wellfound.com/jobs",
      sourceNote: "Discovery link only—not a verified open role or listing.",
      tags: ["Startups", "Early career", "Search"],
      directory: true,
    },
  ],
  jobs: [
    {
      id: "directory-linkedin-jobs",
      title: "Job search on LinkedIn",
      organization: "LinkedIn Jobs",
      category: "Professional network",
      summary: "Search across roles and validate current requirements on each employer's page.",
      description:
        "Use this search destination to explore roles across disciplines. Listings are not vetted here; check the employer, location, responsibilities, compensation disclosure, and current application status.",
      format: "Source directory · check current listings",
      icon: Compass,
      cover: "blue",
      href: "https://www.linkedin.com/jobs/",
      sourceNote: "Discovery link only—not a verified open role or listing.",
      tags: ["Software", "Data", "Design", "Marketing"],
      directory: true,
    },
    {
      id: "directory-wellfound-jobs",
      title: "Startup jobs on Wellfound",
      organization: "Wellfound",
      category: "Startup roles",
      summary: "Explore startup job discovery and verify live role details before applying.",
      description:
        "A discovery destination for startup roles. Review each listing for current status, company details, role expectations, location, and the terms that matter to you.",
      format: "Source directory · check current listings",
      icon: Rocket,
      cover: "rose",
      href: "https://wellfound.com/jobs",
      sourceNote: "Discovery link only—not a verified open role or listing.",
      tags: ["Startups", "Technology", "Search"],
      directory: true,
    },
    {
      id: "directory-internshala-jobs",
      title: "Job discovery on Internshala",
      organization: "Internshala",
      category: "Early-career roles",
      summary: "Browse job-search options and check role scope and eligibility on each live page.",
      description:
        "A discovery destination for roles on the platform. This page does not represent an active opening; confirm the listing status, employer, responsibilities, and application details directly.",
      format: "Source directory · check current listings",
      icon: Briefcase,
      cover: "mint",
      href: "https://internshala.com/jobs/",
      sourceNote: "Discovery link only—not a verified open role or listing.",
      tags: ["Early career", "Job search", "Search"],
      directory: true,
    },
  ],
};

const pageMeta: Record<ResourceKind, { eyebrow: string; title: string; intro: string }> = {
  learn: {
    eyebrow: "Build your foundation",
    title: "Learn skills",
    intro: "Choose a learning path that fits the work you want to do next.",
  },
  projects: {
    eyebrow: "Turn learning into proof",
    title: "Project studio",
    intro: "Small, scoped project briefs to help you practise and show your thinking.",
  },
  hackathons: {
    eyebrow: "Make something with others",
    title: "Hackathon discovery",
    intro: "Explore event directories, then confirm current details with each organizer.",
  },
  internships: {
    eyebrow: "Explore early-career paths",
    title: "Internship discovery",
    intro: "Browse source directories—not verified openings—and check each live listing.",
  },
  jobs: {
    eyebrow: "Find your next direction",
    title: "Job discovery",
    intro: "Search real job directories; availability and requirements change frequently.",
  },
};

const defaultPlans: Record<ResourceKind, string[]> = {
  learn: [
    "Start with the course outline and identify one skill you want to practise.",
    "Set a small weekly time block and work through a lesson actively—not just passively.",
    "Save a short note or code example from each session in your own words.",
    "Apply the idea in a small exercise or project before moving to the next topic.",
  ],
  projects: [],
  hackathons: [
    "Open the organizer's page and confirm dates, format, eligibility, and registration status.",
    "Review the rules, team requirements, and any participation or submission terms.",
    "Choose an idea with a small, achievable demo scope and agree on team roles.",
    "Keep a record of your contribution and document the project after the event.",
  ],
  internships: [
    "Read the full live listing and verify that applications are currently being accepted.",
    "Research the employer and check role scope, location, eligibility, and application terms.",
    "Tailor your resume and portfolio examples to the stated responsibilities.",
    "Track the application date and follow-up details privately in your own system.",
  ],
  jobs: [
    "Check that the role is current and read the employer's full description.",
    "Compare the requirements with your strengths and choose relevant work samples.",
    "Tailor your application honestly and research the company and interview process.",
    "Keep a private record of applications and evaluate roles against your own criteria.",
  ],
};

const styles = `
.resources-view {
  --rv-forest: var(--green, #183b2e);
  --rv-forest-2: var(--green, #234d3d);
  --rv-emerald: var(--green, #16845b);
  --rv-mint: var(--soft-green, #e7f3e9);
  --rv-ivory: var(--surface, #fbfaf5);
  --rv-ink: var(--ink, #24342d);
  --rv-muted: var(--muted-text, #728078);
  --rv-line: var(--line, #e5e9e2);
  --rv-surface: var(--surface, #fff);
  --rv-canvas: var(--canvas, #fbfaf5);
  color: var(--rv-ink);
  width: 100%;
  max-width: 1320px;
  margin-inline: auto;
  padding: clamp(18px, 3vw, 38px);
  font-family: inherit;
}
.resources-view.resources-view--embedded { max-width: none; margin: 0; padding: 0; }
.resources-view * { box-sizing: border-box; }
.resources-view .rv-hero {
  display: flex; align-items: flex-end; justify-content: space-between; gap: 24px;
  padding: clamp(22px, 4vw, 40px); border: 1px solid var(--rv-line); border-radius: 24px;
  background: radial-gradient(ellipse at 88% 8%, rgba(161, 202, 163, .16), transparent 33%), linear-gradient(135deg, var(--rv-surface) 0%, var(--rv-canvas) 100%);
  box-shadow: 0 12px 34px rgba(28, 57, 42, .045);
}
.resources-view .eyebrow { display: inline-flex; align-items: center; gap: 7px; margin: 0 0 10px; color: var(--rv-emerald); font-size: 11px; font-weight: 750; letter-spacing: .14em; text-transform: uppercase; }
.resources-view .rv-hero h1 { margin: 0; color: var(--rv-forest); font-size: clamp(30px, 4vw, 42px); letter-spacing: -.045em; line-height: 1.06; }
.resources-view .rv-hero-copy { max-width: 670px; margin: 12px 0 0; color: var(--rv-muted); font-size: 15px; line-height: 1.65; }
.resources-view .rv-hero-aside { flex: 0 0 auto; display: grid; gap: 8px; min-width: 170px; padding: 15px 17px; border: 1px solid var(--rv-line); border-radius: 16px; background: var(--rv-surface); }
.resources-view .rv-aside-kicker { color: var(--rv-muted); font-size: 11px; font-weight: 650; letter-spacing: .09em; text-transform: uppercase; }
.resources-view .rv-aside-value { display: flex; align-items: center; gap: 9px; color: var(--rv-forest); font-size: 14px; font-weight: 650; }
.resources-view .rv-aside-value svg { color: var(--rv-emerald); }
.resources-view .rv-toolbar { display: flex; flex-direction: column; gap: 17px; margin: 26px 0 18px; }
.resources-view .rv-toolbar-top { display: flex; align-items: center; justify-content: space-between; gap: 20px; }
.resources-view .section-heading { margin: 0; color: var(--rv-forest); font-size: 20px; font-weight: 690; letter-spacing: -.025em; }
.resources-view .rv-result-count { color: var(--rv-muted); font-size: 13px; }
.resources-view .rv-search-wrap { position: relative; width: min(100%, 390px); }
.resources-view .rv-search-wrap > svg { position: absolute; top: 50%; left: 14px; width: 17px; height: 17px; color: #839087; transform: translateY(-50%); pointer-events: none; }
.resources-view .input.rv-search { width: 100%; min-height: 44px; padding: 0 14px 0 42px; border: 1px solid var(--rv-line); border-radius: 13px; outline: none; background: var(--rv-surface); color: var(--rv-ink); font: inherit; font-size: 14px; transition: border-color .18s ease, box-shadow .18s ease; }
.resources-view .input.rv-search::placeholder { color: #98a39b; }
.resources-view .input.rv-search:focus { border-color: #7aac8c; box-shadow: 0 0 0 3px rgba(22, 132, 91, .12); }
.resources-view .rv-filters { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; }
.resources-view .filter-chip { display: inline-flex; align-items: center; min-height: 34px; padding: 0 13px; border: 1px solid var(--rv-line); border-radius: 999px; background: var(--rv-surface); color: var(--rv-muted); font: inherit; font-size: 12px; font-weight: 600; transition: all .16s ease; }
.resources-view .filter-chip:hover { border-color: #a5c4aa; color: var(--rv-forest); }
.resources-view .filter-chip[aria-pressed="true"] { border-color: var(--rv-forest); background: var(--rv-forest); color: #fff; }
.resources-view .cards-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 17px; }
.resources-view .resource-card { display: flex; flex-direction: column; min-width: 0; overflow: hidden; border: 1px solid var(--rv-line); border-radius: 18px; background: var(--rv-surface); box-shadow: 0 5px 20px rgba(29, 54, 39, .035); transition: border-color .2s ease, box-shadow .2s ease, transform .2s ease; }
.resources-view .resource-card:hover { border-color: #ceddcf; box-shadow: 0 13px 27px rgba(29, 54, 39, .085); transform: translateY(-2px); }
.resources-view .resource-cover { position: relative; display: flex; align-items: center; justify-content: space-between; min-height: 142px; overflow: hidden; padding: 18px 19px; isolation: isolate; }
.resources-view .resource-cover::before, .resources-view .resource-cover::after { position: absolute; z-index: -1; border: 1px solid rgba(255,255,255,.42); border-radius: 50%; content: ""; }
.resources-view .resource-cover::before { top: -54px; right: -19px; width: 176px; height: 176px; }
.resources-view .resource-cover::after { right: 26px; bottom: -104px; width: 202px; height: 202px; }
.resources-view .rv-cover--mint { background: linear-gradient(135deg, #d8efdf, #a9d4ba); color: #1d6046; }
.resources-view .rv-cover--forest { background: linear-gradient(135deg, #214b39, #397b5b); color: #eff8ed; }
.resources-view .rv-cover--sand { background: linear-gradient(135deg, #f1e8d1, #dbd4b5); color: #645c36; }
.resources-view .rv-cover--lilac { background: linear-gradient(135deg, #eae6f2, #c9c7df); color: #514d76; }
.resources-view .rv-cover--blue { background: linear-gradient(135deg, #d9e9e8, #a8cfc7); color: #245e57; }
.resources-view .rv-cover--rose { background: linear-gradient(135deg, #f5e4dc, #e4bfb0); color: #895943; }
.resources-view .rv-cover--gold { background: linear-gradient(135deg, #f2ebd4, #dfd19e); color: #75632d; }
.resources-view .rv-cover-label { align-self: flex-start; display: inline-flex; align-items: center; gap: 7px; padding: 7px 10px; border: 1px solid rgba(255,255,255,.48); border-radius: 999px; background: rgba(255,255,255,.42); color: currentColor; font-size: 10px; font-weight: 720; letter-spacing: .065em; text-transform: uppercase; backdrop-filter: blur(8px); }
.resources-view .rv-cover-icon { position: relative; z-index: 1; display: grid; width: 72px; height: 72px; place-items: center; border: 1px solid rgba(255,255,255,.5); border-radius: 22px; background: rgba(255,255,255,.38); box-shadow: 0 12px 24px rgba(30,54,38,.07); transform: rotate(4deg); }
.resources-view .rv-cover-icon svg { width: 34px; height: 34px; stroke-width: 1.5; }
.resources-view .rv-cover-stamp { position: absolute; right: 18px; bottom: 14px; color: currentColor; font-size: 9px; font-weight: 760; letter-spacing: .15em; opacity: .66; text-transform: uppercase; }
.resources-view .rv-card-body { display: flex; flex: 1; flex-direction: column; padding: 17px 18px 16px; }
.resources-view .rv-card-meta { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 11px; }
.resources-view .badge.rv-category { display: inline-flex; align-items: center; width: fit-content; max-width: 100%; padding: 5px 9px; border: 1px solid var(--rv-line); border-radius: 999px; background: var(--rv-mint); color: var(--rv-forest); font-size: 10px; font-weight: 680; letter-spacing: .02em; }
.resources-view .rv-status { display: inline-flex; align-items: center; gap: 5px; color: var(--rv-emerald); font-size: 11px; font-weight: 650; white-space: nowrap; }
.resources-view .rv-status svg { width: 13px; height: 13px; }
.resources-view .resource-card h3 { margin: 0; color: var(--rv-forest); font-size: 17px; font-weight: 700; letter-spacing: -.025em; line-height: 1.28; }
.resources-view .rv-provider { margin: 6px 0 0; color: var(--rv-muted); font-size: 11px; font-weight: 630; letter-spacing: .035em; }
.resources-view .muted.rv-summary { min-height: 43px; margin: 11px 0 14px; color: var(--rv-muted); font-size: 13px; line-height: 1.62; }
.resources-view .rv-card-foot { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-top: auto; padding-top: 12px; border-top: 1px solid var(--rv-line); }
.resources-view .rv-format { display: flex; align-items: center; gap: 6px; min-width: 0; color: #818d84; font-size: 10px; line-height: 1.35; }
.resources-view .rv-format svg { width: 13px; height: 13px; flex: 0 0 auto; }
.resources-view .rv-actions { display: flex; align-items: center; justify-content: flex-end; gap: 7px; margin-top: 13px; }
.resources-view .btn { display: inline-flex; align-items: center; justify-content: center; gap: 7px; min-height: 35px; padding: 0 12px; border: 1px solid transparent; border-radius: 10px; font: inherit; font-size: 11px; font-weight: 680; text-decoration: none; transition: all .16s ease; }
.resources-view .btn svg { width: 14px; height: 14px; }
.resources-view .btn-primary { border-color: var(--rv-forest); background: var(--rv-forest); color: #fff; }
.resources-view .btn-primary:hover { border-color: var(--rv-forest-2); background: var(--rv-forest-2); }
.resources-view .btn-secondary { border-color: var(--rv-line); background: var(--rv-surface); color: var(--rv-ink); }
.resources-view .btn-secondary:hover { border-color: var(--rv-line); background: var(--rv-canvas); color: var(--rv-forest); }
.resources-view .btn:focus-visible, .resources-view .filter-chip:focus-visible, .resources-view .rv-icon-button:focus-visible, .resources-view a:focus-visible { outline: 3px solid rgba(22,132,91,.28); outline-offset: 2px; }
.resources-view .btn:disabled { cursor: default; opacity: .78; }
.resources-view .rv-icon-button { display: inline-grid; width: 35px; height: 35px; flex: 0 0 auto; place-items: center; border: 1px solid var(--rv-line); border-radius: 10px; background: var(--rv-surface); color: var(--rv-muted); transition: all .16s ease; }
.resources-view .rv-icon-button:hover { border-color: #b5ceba; color: var(--rv-forest); }
.resources-view .rv-icon-button[aria-pressed="true"] { border-color: #c7e0ca; background: #edf7ed; color: var(--rv-emerald); }
.resources-view .rv-icon-button svg { width: 15px; height: 15px; }
.resources-view .rv-discovery-note { display: flex; align-items: flex-start; gap: 10px; margin: 3px 0 18px; padding: 12px 14px; border: 1px solid var(--rv-line); border-radius: 12px; background: var(--rv-mint); color: var(--rv-muted); font-size: 12px; line-height: 1.55; }
.resources-view .rv-discovery-note svg { width: 16px; height: 16px; flex: 0 0 auto; color: #8b854f; }
.resources-view .rv-empty { display: grid; min-height: 250px; place-items: center; padding: 28px; border: 1px dashed var(--rv-line); border-radius: 18px; background: var(--rv-canvas); text-align: center; }
.resources-view .rv-empty-icon { display: grid; width: 46px; height: 46px; margin: 0 auto 12px; place-items: center; border-radius: 15px; background: var(--rv-mint); color: var(--rv-emerald); }
.resources-view .rv-empty-icon svg { width: 21px; height: 21px; }
.resources-view .rv-empty h3 { margin: 0; color: var(--rv-forest); font-size: 16px; }
.resources-view .rv-empty p { max-width: 390px; margin: 7px 0 0; color: var(--rv-muted); font-size: 13px; line-height: 1.55; }
.resources-view .rv-modal-backdrop { position: fixed; z-index: 1000; inset: 0; display: grid; overflow-y: auto; place-items: center; padding: 22px; background: rgba(16, 33, 25, .53); backdrop-filter: blur(5px); }
.resources-view .rv-dialog { position: relative; width: min(100%, 700px); max-height: min(88vh, 860px); overflow: auto; border: 1px solid var(--rv-line); border-radius: 23px; background: var(--rv-ivory); box-shadow: 0 28px 90px rgba(10, 25, 17, .28); }
.resources-view .rv-dialog-header { position: relative; min-height: 164px; padding: 27px 30px 24px; overflow: hidden; isolation: isolate; }
.resources-view .rv-dialog-header::before { position: absolute; z-index: -1; top: -90px; right: -16px; width: 260px; height: 260px; border: 1px solid rgba(255,255,255,.38); border-radius: 50%; content: ""; }
.resources-view .rv-dialog-header .eyebrow { color: rgba(255,255,255,.78); }
.resources-view .rv-dialog-header h2 { max-width: 560px; margin: 10px 44px 0 0; color: #fff; font-size: clamp(23px, 4vw, 31px); letter-spacing: -.035em; line-height: 1.16; }
.resources-view .rv-dialog-header p { margin: 8px 0 0; color: rgba(255,255,255,.77); font-size: 12px; }
.resources-view .rv-dialog-close { position: absolute; top: 17px; right: 17px; display: grid; width: 38px; height: 38px; place-items: center; border: 1px solid rgba(255,255,255,.42); border-radius: 12px; background: rgba(255,255,255,.17); color: #fff; transition: background .15s ease; }
.resources-view .rv-dialog-close:hover { background: rgba(255,255,255,.28); }
.resources-view .rv-dialog-close svg { width: 18px; height: 18px; }
.resources-view .rv-dialog-content { padding: 24px 30px 28px; }
.resources-view .rv-detail-summary { margin: 0 0 18px; color: var(--rv-muted); font-size: 14px; line-height: 1.75; }
.resources-view .rv-detail-pills { display: flex; flex-wrap: wrap; gap: 7px; margin: 0 0 22px; }
.resources-view .rv-detail-pill { padding: 6px 10px; border: 1px solid var(--rv-line); border-radius: 999px; background: var(--rv-surface); color: var(--rv-muted); font-size: 11px; }
.resources-view .rv-detail-block { margin-top: 21px; padding-top: 19px; border-top: 1px solid var(--rv-line); }
.resources-view .rv-detail-block h3 { display: flex; align-items: center; gap: 8px; margin: 0 0 12px; color: var(--rv-forest); font-size: 15px; letter-spacing: -.01em; }
.resources-view .rv-detail-block h3 svg { width: 17px; height: 17px; color: var(--rv-emerald); }
.resources-view .rv-plan { display: grid; gap: 10px; margin: 0; padding: 0; list-style: none; counter-reset: plan; }
.resources-view .rv-plan li { display: grid; grid-template-columns: 27px 1fr; gap: 10px; align-items: start; color: var(--rv-muted); font-size: 13px; line-height: 1.55; counter-increment: plan; }
.resources-view .rv-plan li::before { display: grid; width: 25px; height: 25px; place-items: center; border: 1px solid var(--rv-line); border-radius: 9px; background: var(--rv-mint); color: var(--rv-forest); content: counter(plan, decimal-leading-zero); font-size: 9px; font-weight: 750; }
.resources-view .rv-directory-callout { display: flex; align-items: flex-start; gap: 10px; padding: 13px; border: 1px solid var(--rv-line); border-radius: 12px; background: var(--rv-mint); color: var(--rv-muted); font-size: 12px; line-height: 1.6; }
.resources-view .rv-directory-callout svg { width: 16px; height: 16px; flex: 0 0 auto; margin-top: 1px; }
.resources-view .rv-detail-actions { display: flex; flex-wrap: wrap; gap: 9px; margin-top: 22px; }
.resources-view .rv-github-form { display: grid; gap: 10px; }
.resources-view .rv-form-row { display: flex; gap: 8px; }
.resources-view .input.rv-github-input { min-width: 0; min-height: 40px; flex: 1; padding: 0 12px; border: 1px solid var(--rv-line); border-radius: 10px; background: var(--rv-surface); color: var(--rv-ink); font: inherit; font-size: 12px; }
.resources-view .input.rv-github-input:focus { border-color: #7aac8c; outline: 3px solid rgba(22,132,91,.1); }
.resources-view .rv-form-error { margin: 0; color: #aa4139; font-size: 12px; }
.resources-view .rv-submission-list { display: grid; gap: 7px; margin: 13px 0 0; padding: 0; list-style: none; }
.resources-view .rv-submission-list li { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; padding: 9px 11px; border: 1px solid var(--rv-line); border-radius: 10px; background: var(--rv-surface); color: var(--rv-muted); font-size: 11px; }
.resources-view .rv-submission-list a { display: inline-flex; align-items: center; gap: 6px; overflow-wrap: anywhere; color: var(--rv-forest); font-weight: 640; text-decoration: none; }
.resources-view .rv-submission-list a:hover { color: var(--rv-emerald); text-decoration: underline; }
.resources-view .rv-submission-list a svg { width: 12px; height: 12px; }
.resources-view .rv-dialog-footer { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-top: 24px; padding-top: 17px; border-top: 1px solid var(--rv-line); }
.resources-view .rv-source-note { margin: 0; color: var(--rv-muted); font-size: 10px; line-height: 1.5; }
.resources-view .rv-bottom-note { margin: 22px 0 0; color: var(--rv-muted); font-size: 11px; line-height: 1.55; text-align: center; }
@media (max-width: 980px) { .resources-view .cards-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 680px) {
  .resources-view { padding: 16px; }
  .resources-view.resources-view--embedded { padding: 0; }
  .resources-view .rv-hero { align-items: flex-start; flex-direction: column; gap: 18px; border-radius: 19px; }
  .resources-view .rv-hero-aside { display: flex; align-items: center; justify-content: space-between; width: 100%; }
  .resources-view .rv-toolbar-top { align-items: flex-start; flex-direction: column; gap: 12px; }
  .resources-view .rv-search-wrap { width: 100%; }
  .resources-view .cards-grid { grid-template-columns: 1fr; gap: 13px; }
  .resources-view .resource-cover { min-height: 126px; }
  .resources-view .rv-modal-backdrop { align-items: end; padding: 0; }
  .resources-view .rv-dialog { width: 100%; max-height: 92vh; border-radius: 22px 22px 0 0; }
  .resources-view .rv-dialog-header { padding: 24px 22px 20px; }
  .resources-view .rv-dialog-content { padding: 20px 22px 25px; }
  .resources-view .rv-dialog-footer { align-items: flex-start; flex-direction: column; }
  .resources-view .rv-form-row { align-items: stretch; flex-direction: column; }
}
@media (prefers-reduced-motion: reduce) { .resources-view *, .resources-view *::before, .resources-view *::after { scroll-behavior: auto !important; transition-duration: .01ms !important; } }
`;

function readSubmissions(): Submission[] {
  if (typeof window === "undefined") return [];
  try {
    const stored = window.localStorage.getItem(submissionStorageKey);
    const parsed: unknown = stored ? JSON.parse(stored) : [];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (entry): entry is Submission =>
        Boolean(entry) &&
        typeof entry === "object" &&
        typeof (entry as Submission).resourceId === "string" &&
        typeof (entry as Submission).url === "string" &&
        typeof (entry as Submission).submittedAt === "string",
    );
  } catch {
    return [];
  }
}

export function ResourcesView({
  kind,
  onSave,
  saved,
  onComplete,
  completed,
  search = "",
  embedded = false,
  projectSubmissions,
  onProjectSubmissionsChange,
}: ResourcesViewProps) {
  const parentSubmissionPropsProvided =
    projectSubmissions !== undefined || onProjectSubmissionsChange !== undefined;
  const [query, setQuery] = useState(search);
  const [activeCategory, setActiveCategory] = useState("All");
  const [selected, setSelected] = useState<Resource | null>(null);
  const [localSubmissions, setLocalSubmissions] = useState<Submission[]>(() =>
    parentSubmissionPropsProvided ? [] : readSubmissions(),
  );
  const [githubUrl, setGithubUrl] = useState("");
  const [submissionError, setSubmissionError] = useState("");
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const items = resources[kind];
  const meta = pageMeta[kind];
  const isDiscovery = kind === "hackathons" || kind === "internships" || kind === "jobs";
  const submissions = projectSubmissions ?? localSubmissions;

  useEffect(() => {
    setQuery(search);
  }, [search]);

  useEffect(() => {
    setActiveCategory("All");
    setSelected(null);
    setGithubUrl("");
    setSubmissionError("");
  }, [kind]);

  useEffect(() => {
    if (!selected) return;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();
    const closeOnEscape = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [selected]);

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(items.map(item => item.category)))],
    [items],
  );

  const filteredItems = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase();
    return items.filter(item => {
      const matchesCategory = activeCategory === "All" || item.category === activeCategory;
      const searchable = [
        item.title,
        item.organization,
        item.category,
        item.summary,
        item.format,
        ...item.tags,
      ]
        .join(" ")
        .toLocaleLowerCase();
      return matchesCategory && (!normalizedQuery || searchable.includes(normalizedQuery));
    });
  }, [activeCategory, items, query]);

  const selectedSubmissions = selected
    ? submissions.filter(submission => submission.resourceId === selected.id)
    : [];

  const openResource = (resource: Resource) => {
    setSelected(resource);
    setGithubUrl("");
    setSubmissionError("");
  };

  const handleSubmission = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selected || kind !== "projects") return;
    let parsedUrl: URL;
    try {
      parsedUrl = new URL(githubUrl.trim());
    } catch {
      setSubmissionError("Enter a complete GitHub repository URL, such as https://github.com/you/project.");
      return;
    }
    const host = parsedUrl.hostname.toLocaleLowerCase();
    const parts = parsedUrl.pathname.split("/").filter(Boolean);
    const owner = parts[0] ?? "";
    const repository = (parts[1] ?? "").replace(/\.git$/i, "");
    const validOwner = /^[a-z\d](?:[a-z\d-]{0,37}[a-z\d])?$/i.test(owner);
    const validRepository = /^[a-z\d][a-z\d._-]*$/i.test(repository) && repository !== "." && repository !== "..";
    if (
      parsedUrl.protocol !== "https:" ||
      host !== "github.com" ||
      parsedUrl.username !== "" ||
      parsedUrl.password !== "" ||
      parsedUrl.port !== "" ||
      parsedUrl.search !== "" ||
      parsedUrl.hash !== "" ||
      parts.length !== 2 ||
      !validOwner ||
      !validRepository
    ) {
      setSubmissionError("Use an HTTPS github.com repository URL with a valid owner and repository name.");
      return;
    }

    const normalizedUrl = `https://github.com/${owner}/${repository}`;
    const repositoryKey = normalizedUrl.toLocaleLowerCase();
    if (
      submissions.some(submission =>
        submission.resourceId === selected.id &&
        submission.url.toLocaleLowerCase().replace(/\/$/, "").replace(/\.git$/, "") === repositoryKey,
      )
    ) {
      setSubmissionError("That repository is already linked to this project brief.");
      return;
    }
    if (projectSubmissions !== undefined && !onProjectSubmissionsChange) {
      setSubmissionError("The workspace has not provided a way to update saved project links.");
      return;
    }

    const nextSubmissions = [
      { resourceId: selected.id, url: normalizedUrl, submittedAt: new Date().toISOString() },
      ...submissions,
    ];
    if (!parentSubmissionPropsProvided) {
      try {
        window.localStorage.setItem(submissionStorageKey, JSON.stringify(nextSubmissions));
      } catch {
        setSubmissionError("Your browser could not save this submission locally. Check storage settings and try again.");
        return;
      }
    }
    onProjectSubmissionsChange?.(nextSubmissions);
    if (projectSubmissions === undefined) setLocalSubmissions(nextSubmissions);
    setGithubUrl("");
    setSubmissionError("");
  };

  const handleDialogKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Tab") return;
    const dialog = event.currentTarget;
    const focusable = Array.from(
      dialog.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])',
      ),
    ).filter(element => element.offsetParent !== null);
    if (focusable.length === 0) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  return (
    <section
      className={`resources-view${embedded ? " resources-view--embedded" : ""}`}
      aria-labelledby={!embedded ? "resources-title" : undefined}
      aria-label={embedded ? meta.title : undefined}
    >
      <style>{styles}</style>
      {!embedded && (
        <header className="rv-hero panel">
          <div>
            <p className="eyebrow"><Sparkles size={13} aria-hidden="true" /> {meta.eyebrow}</p>
            <h1 id="resources-title">{meta.title}</h1>
            <p className="rv-hero-copy">{meta.intro}</p>
          </div>
          <aside className="rv-hero-aside" aria-label="Resource overview">
            <span className="rv-aside-kicker">In this collection</span>
            <span className="rv-aside-value"><BookOpen size={16} aria-hidden="true" /> {items.length} curated {items.length === 1 ? "resource" : "resources"}</span>
          </aside>
        </header>
      )}

      {isDiscovery && (
        <div className="rv-discovery-note" role="note">
          <Compass aria-hidden="true" />
          <span><strong>Discovery links only.</strong> These are source directories, not verified open opportunities. Check each organizer or employer for current listings, dates, eligibility, and terms.</span>
        </div>
      )}

      <div className="rv-toolbar">
        <div className="rv-toolbar-top">
          <div>
            <h2 className="section-heading">Explore resources</h2>
            <span className="rv-result-count" aria-live="polite">Showing {filteredItems.length} of {items.length}</span>
          </div>
          <label className="rv-search-wrap">
            <Search aria-hidden="true" />
            <input
              className="input rv-search"
              type="search"
              value={query}
              onChange={event => setQuery(event.currentTarget.value)}
              placeholder={`Search ${meta.title.toLocaleLowerCase()}…`}
              aria-label={`Search ${meta.title.toLocaleLowerCase()}`}
            />
          </label>
        </div>
        <div className="rv-filters" role="group" aria-label="Filter resources by category">
          {categories.map(category => (
            <button
              className="filter-chip"
              type="button"
              key={category}
              aria-pressed={activeCategory === category}
              onClick={() => setActiveCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      {filteredItems.length > 0 ? (
        <div className="cards-grid">
          {filteredItems.map(item => {
            const Icon = item.icon;
            const isSaved = saved.includes(item.id);
            const isComplete = completed.includes(item.id);
            return (
              <article className="resource-card" key={item.id}>
                <div className={`resource-cover rv-cover--${item.cover}`} aria-hidden="true">
                  <span className="rv-cover-label"><Icon size={12} /> {item.category}</span>
                  <span className="rv-cover-icon"><Icon /></span>
                  <span className="rv-cover-stamp">Pathpilot · {kind}</span>
                </div>
                <div className="resource-body rv-card-body">
                  <div className="rv-card-meta">
                    <span className="badge rv-category">{item.category}</span>
                    {isComplete && <span className="rv-status"><Check aria-hidden="true" /> {isDiscovery ? "Reviewed" : "Complete"}</span>}
                  </div>
                  <h3>{item.title}</h3>
                  <p className="rv-provider">{item.organization}</p>
                  <p className="muted rv-summary">{item.summary}</p>
                  <div className="rv-card-foot">
                    <span className="rv-format"><Clock3 aria-hidden="true" /> {item.format}</span>
                    {item.directory && <span className="rv-status">Directory</span>}
                  </div>
                  <div className="rv-actions">
                    <button
                      type="button"
                      className="rv-icon-button"
                      aria-label={isSaved ? `Saved: ${item.title}` : `Save ${item.title}`}
                      aria-pressed={isSaved}
                      title={isSaved ? "Saved to your resources" : "Save resource"}
                      onClick={() => { if (!isSaved) onSave(item.id); }}
                    >
                      {isSaved ? <Check aria-hidden="true" /> : <Bookmark aria-hidden="true" />}
                    </button>
                    <button type="button" className="btn btn-secondary" onClick={() => openResource(item)}>
                      {item.directory ? "View source" : kind === "projects" ? "Open project plan" : "Explore resource"}
                      <ArrowUpRight aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="rv-empty" role="status">
          <div>
            <span className="rv-empty-icon"><Search aria-hidden="true" /></span>
            <h3>No matches found</h3>
            <p>Try another search or choose a different category to see more resources.</p>
          </div>
        </div>
      )}

      <p className="rv-bottom-note">{kind === "projects" ? "Project ideas are recommendations for practice, not real offers or client work." : isDiscovery ? "Directory links help you discover opportunities; always verify current details at the source." : "Pick one next step, make a little progress, and come back when you’re ready for the next."}</p>

      {selected && (
        <div
          className="rv-modal-backdrop"
          onMouseDown={event => { if (event.target === event.currentTarget) setSelected(null); }}
        >
          <div
            className="rv-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="resource-dialog-title"
            aria-describedby="resource-dialog-description"
            onKeyDown={handleDialogKeyDown}
          >
            <header className={`rv-dialog-header rv-cover--${selected.cover}`}>
              <p className="eyebrow"><Sparkles size={13} aria-hidden="true" /> {selected.category}</p>
              <h2 id="resource-dialog-title">{selected.title}</h2>
              <p>{selected.organization} <span aria-hidden="true">·</span> {selected.format}</p>
              <button
                ref={closeButtonRef}
                className="rv-dialog-close"
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close resource details"
              >
                <X aria-hidden="true" />
              </button>
            </header>
            <div className="rv-dialog-content">
              <p className="rv-detail-summary" id="resource-dialog-description">{selected.description}</p>
              <div className="rv-detail-pills" aria-label="Topics">
                {selected.tags.map(tag => <span className="rv-detail-pill" key={tag}>{tag}</span>)}
              </div>

              {selected.directory ? (
                <div className="rv-directory-callout" role="note">
                  <Compass aria-hidden="true" />
                  <span><strong>Source directory · check current listings.</strong> This is a discovery link, not a verified opening. Confirm the latest status, eligibility, dates, and terms with the organizer or employer.</span>
                </div>
              ) : (
                <div className="rv-detail-block">
                  <h3><Lightbulb aria-hidden="true" /> {kind === "projects" ? "A practical project plan" : kind === "learn" ? "A simple way to get started" : "A useful next-step checklist"}</h3>
                  <ol className="rv-plan">
                    {(selected.plan ?? defaultPlans[kind]).map((step, index) => <li key={`${index}-${step}`}>{step}</li>)}
                  </ol>
                </div>
              )}

              {kind === "projects" && (
                <div className="rv-detail-block">
                  <h3><Github aria-hidden="true" /> Add a GitHub project link</h3>
                  <p className="muted rv-summary" style={{ minHeight: 0, margin: "-3px 0 13px" }}>
                    {parentSubmissionPropsProvided
                      ? "Project links are managed by your workspace. These are portfolio recommendations; repository ownership and project content are not externally verified."
                      : "Project links are saved in this browser only. These are portfolio recommendations; repository ownership and project content are not externally verified."}
                  </p>
                  <form className="rv-github-form" onSubmit={handleSubmission}>
                    <div className="rv-form-row">
                      <input
                        className="input rv-github-input"
                        type="url"
                        value={githubUrl}
                        onChange={event => { setGithubUrl(event.currentTarget.value); setSubmissionError(""); }}
                        placeholder="https://github.com/you/project"
                        aria-label="GitHub repository URL"
                        aria-describedby={submissionError ? "github-submission-error" : undefined}
                        required
                      />
                      <button type="submit" className="btn btn-primary"><Github aria-hidden="true" /> Save link</button>
                    </div>
                    {submissionError && <p className="rv-form-error" id="github-submission-error" role="alert">{submissionError}</p>}
                  </form>
                  {selectedSubmissions.length > 0 && (
                    <ul className="rv-submission-list" aria-label="Saved project portfolio links">
                      {selectedSubmissions.map((submission, index) => (
                        <li key={`${submission.submittedAt}-${index}`}>
                          <a href={submission.url} target="_blank" rel="noreferrer">
                            <Github aria-hidden="true" /> {submission.url} <ExternalLink aria-hidden="true" />
                          </a>
                          <time dateTime={submission.submittedAt}>{new Date(submission.submittedAt).toLocaleDateString()}</time>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              <div className="rv-detail-actions">
                {selected.href && (
                  <a className="btn btn-primary" href={selected.href} target="_blank" rel="noreferrer">
                    {selected.directory ? "Open source directory" : "Open learning resource"}<ExternalLink aria-hidden="true" />
                  </a>
                )}
                <button
                  type="button"
                  className="btn btn-secondary"
                  aria-pressed={saved.includes(selected.id)}
                  disabled={saved.includes(selected.id)}
                  onClick={() => onSave(selected.id)}
                >
                  {saved.includes(selected.id) ? <Check aria-hidden="true" /> : <Bookmark aria-hidden="true" />}
                  {saved.includes(selected.id) ? "Saved" : "Save for later"}
                </button>
              </div>
              {selected.sourceNote && (
                <div className="rv-detail-block">
                  <p className="rv-source-note">{selected.sourceNote}</p>
                </div>
              )}
              <footer className="rv-dialog-footer">
                <p className="rv-source-note">{selected.directory ? "Listings and availability can change; check the live source." : kind === "projects" ? "Suggested practice brief · no client or employer relationship implied." : "Choose a pace and adapt these steps to your goals."}</p>
                <button
                  type="button"
                  className="btn btn-secondary"
                  disabled={completed.includes(selected.id)}
                  onClick={() => onComplete(selected.id)}
                >
                  {completed.includes(selected.id) ? <Check aria-hidden="true" /> : <Check aria-hidden="true" />}
                  {completed.includes(selected.id) ? (selected.directory ? "Reviewed" : "Completed") : (selected.directory ? "Mark reviewed" : "Mark complete")}
                </button>
              </footer>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
