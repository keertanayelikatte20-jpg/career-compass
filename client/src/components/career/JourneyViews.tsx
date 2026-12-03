import { useState } from "react";
import {
  ArrowRight,
  BarChart3,
  BriefcaseBusiness,
  Check,
  ChevronDown,
  ChevronUp,
  Code2,
  Compass,
  GraduationCap,
  Loader2,
  Palette,
  RefreshCw,
  Shield,
  Sparkles,
  Target,
  ExternalLink,
  LogOut,
} from "lucide-react";
import { Streamdown } from "streamdown";
import {
  careers,
  getRoadmap,
  type Profile,
  type StudentState,
} from "@/lib/career";
import { toast } from "sonner";
export function DiscoverView({
  profile,
  onSelect,
  onAssessment,
  assessment,
  askAI,
}: {
  profile: Profile;
  onSelect: (c: string) => void;
  onAssessment: () => void;
  assessment?: string;
  askAI: (
    message: string,
    mode?: "mentor" | "resume" | "interview" | "assessment"
  ) => Promise<string>;
}) {
  const [filter, setFilter] = useState("All paths");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(assessment || "");
  const icons = [
    Code2,
    Palette,
    BarChart3,
    BriefcaseBusiness,
    Shield,
    BarChart3,
  ];
  async function recommend() {
    setLoading(true);
    try {
      setResult(
        await askAI(
          "Based on my profile, recommend three possible career directions. Explain why each might fit, typical qualifications, useful skills, and a small activity to try this week. If I am unsure, help me explore rather than force one choice.",
          "assessment"
        )
      );
    } catch (e) {
      toast.error(
        e instanceof Error ? e.message : "Could not get recommendations."
      );
    } finally {
      setLoading(false);
    }
  }
  return (
    <>
      <section className="assessment-panel panel">
        <span className="career-icon mint">
          <Compass size={25} />
        </span>
        <div>
          <h2>You don’t have to figure it out alone.</h2>
          <p className="muted">
            A few thoughtful questions can open up a world of possibilities.
          </p>
        </div>
        <button className="btn btn-primary" onClick={onAssessment}>
          Discover my fit
          <Sparkles size={15} />
        </button>
      </section>
      <div className="filter-bar">
        {[
          "All paths",
          "Technology",
          "Design",
          "Data & AI",
          "Business",
          "Finance",
        ].map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`filter-chip ${filter === f ? "active" : ""}`}
          >
            {f}
          </button>
        ))}
        <button
          className="text-button"
          style={{ marginLeft: "auto" }}
          disabled={loading}
          onClick={recommend}
        >
          {loading ? (
            <Loader2 size={14} className="spin" />
          ) : (
            <Sparkles size={14} />
          )}
          Get AI suggestions
        </button>
      </div>
      {result && (
        <section className="panel assessment-result">
          <div className="section-heading">
            <h2>
              <Sparkles size={18} />
              Your exploratory career guidance
            </h2>
            <button
              className="icon-button"
              onClick={recommend}
              disabled={loading}
              aria-label="Refresh guidance"
            >
              <RefreshCw size={16} />
            </button>
          </div>
          <Streamdown>{result}</Streamdown>
          <p className="muted" style={{ marginTop: 12 }}>
            AI guidance is a starting point, not a guarantee or professional
            assessment.
          </p>
        </section>
      )}
      <div className="cards-grid">
        {careers
          .filter(c => filter === "All paths" || filter === c.category)
          .map(c => {
            const Icon = icons[careers.indexOf(c)];
            return (
              <article className="career-card panel" key={c.title}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <span className={`career-icon ${c.color}`}>
                    <Icon size={23} />
                  </span>
                  <span className="badge">{c.category}</span>
                </div>
                <h2>{c.title}</h2>
                <p>{c.description}</p>
                <div className="career-skill-list">
                  {c.skills.map(s => (
                    <span className="badge" key={s}>
                      {s}
                    </span>
                  ))}
                </div>
                <strong className="detail-label">Useful foundations</strong>
                <p className="qualification">{c.qualification}</p>
                <strong className="detail-label">Where it can lead</strong>
                <p className="qualification">{c.outlook}</p>
                <button
                  onClick={() => onSelect(c.title)}
                  className={`btn ${profile.career === c.title ? "btn-secondary" : "btn-primary"}`}
                >
                  {profile.career === c.title ? (
                    <>
                      <Check size={14} />
                      Your current direction
                    </>
                  ) : (
                    <>
                      Explore this path
                      <ArrowRight size={14} />
                    </>
                  )}
                </button>
              </article>
            );
          })}
      </div>
      <p className="career-disclaimer">
        Career paths are recommendations, not eligibility or employment
        guarantees. Salaries vary widely by location, skills, and employer;
        compare current local salary data before deciding. For stream and degree
        choices, check institution prerequisites and speak with a qualified
        counselor.
      </p>
    </>
  );
}
export function RoadmapView({
  state,
  onToggle,
}: {
  state: StudentState;
  onToggle: (id: string) => void;
}) {
  const [expanded, setExpanded] = useState<string | null>(null);
  const steps = getRoadmap(state.profile, state.roadmap);
  const done = steps.filter(s => state.completed.includes(s.id)).length;
  const percent = Math.round((done / steps.length) * 100);
  return (
    <>
      <section className="panel roadmap-summary">
        <div
          className="roadmap-ring"
          style={{
            background: `conic-gradient(var(--green) ${percent}%,var(--soft-green) 0)`,
          }}
        >
          <div>
            <strong>{percent}%</strong>
            <small>COMPLETE</small>
          </div>
        </div>
        <div>
          <div className="eyebrow">YOUR PERSONALIZED PATH</div>
          <h2>
            {state.profile.career === "I don't know yet"
              ? "Find a direction that feels right"
              : `Your path to ${state.profile.career}`}
          </h2>
          <p className="muted">
            {state.profile.education} · {done} of {steps.length} milestones
            complete · Go at your own pace
          </p>
          <div className="progress-bar">
            <span style={{ width: `${percent}%` }} />
          </div>
        </div>
      </section>
      {state.assessment && (
        <details className="panel roadmap-guidance">
          <summary>
            <Sparkles size={16} />
            Your career guidance <ChevronDown size={14} />
          </summary>
          <div>
            <Streamdown>{state.assessment}</Streamdown>
          </div>
        </details>
      )}
      <div className="roadmap-list">
        {steps.map((s, i) => {
          const complete = state.completed.includes(s.id);
          const open = expanded === s.id;
          return (
            <article
              key={s.id}
              className={`roadmap-step panel ${complete ? "is-done" : ""}`}
            >
              <button
                className="step-toggle"
                onClick={() => onToggle(s.id)}
                title={complete ? "Mark incomplete" : "Mark complete"}
                aria-label={`${complete ? "Mark incomplete" : "Complete"}: ${s.title}`}
                aria-pressed={complete}
              >
                {complete ? (
                  <Check size={15} />
                ) : (
                  String(i + 1).padStart(2, "0")
                )}
              </button>
              <div className="step-content">
                <div className="step-title-row">
                  <h3>{s.title}</h3>
                  <button
                    className="icon-button"
                    aria-label={`${open ? "Hide" : "Show"} ${s.title} details`}
                    onClick={() => setExpanded(open ? null : s.id)}
                    aria-expanded={open}
                  >
                    {open ? <ChevronUp size={17} /> : <ChevronDown size={17} />}
                  </button>
                </div>
                <p>{s.description}</p>
                <div className="step-tags">
                  <span className="badge">{s.time}</span>
                  <span className="badge">{s.difficulty}</span>
                  {complete && (
                    <span className="badge badge-green">Completed</span>
                  )}
                </div>
                {open && (
                  <div className="step-details">
                    <strong>Put it into practice</strong>
                    <p>{s.assignment}</p>
                    <strong>Recommended learning resource</strong>
                    <a
                      className="text-button"
                      href={s.url}
                      target={s.url.startsWith("http") ? "_blank" : undefined}
                      rel="noreferrer"
                    >
                      {s.resource}
                      <ExternalLink size={13} />
                    </a>
                    <p className="muted" style={{ marginTop: 10 }}>
                      Time estimates are suggestions. Complete a step when you
                      can explain it and show what you learned.
                    </p>
                    <button
                      className={`btn ${complete ? "btn-secondary" : "btn-primary"}`}
                      onClick={() => onToggle(s.id)}
                    >
                      {complete
                        ? "Mark as incomplete"
                        : "I’ve completed this step"}
                      <Check size={14} />
                    </button>
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}
export function ProfileView({
  state,
  demo,
  signedIn,
  onSave,
  onLogin,
  onLogout,
  onReset,
  onAssessment,
  saving,
}: {
  state: StudentState;
  demo: boolean;
  signedIn: boolean;
  onSave: (p: Profile) => void;
  onLogin: () => void;
  onLogout: () => void;
  onReset: () => void;
  onAssessment: () => void;
  saving: boolean;
}) {
  const [p, setP] = useState(state.profile);
  const [skillsText, setSkillsText] = useState(state.profile.skills.join(", "));
  const [interestsText, setInterestsText] = useState(
    state.profile.interests.join(", ")
  );
  function patch(key: keyof Profile, value: any) {
    setP(prev => ({ ...prev, [key]: value }));
  }
  return (
    <div className="profile-grid">
      <form
        className="panel profile-form"
        onSubmit={e => {
          e.preventDefault();
          onSave({
            ...p,
            skills: skillsText
              .split(",")
              .map(s => s.trim())
              .filter(Boolean),
            interests: interestsText
              .split(",")
              .map(s => s.trim())
              .filter(Boolean),
          });
        }}
      >
        <div className="section-heading">
          <h2>Your story, in your words</h2>
          <span className="badge">
            {signedIn ? "Private profile" : "Guest profile"}
          </span>
        </div>
        <div className="form-grid">
          <label className="field-label">
            Name
            <input
              required
              maxLength={70}
              className="input"
              value={p.name}
              onChange={e => patch("name", e.target.value)}
            />
          </label>
          <label className="field-label">
            Education
            <select
              className="input"
              value={p.education}
              onChange={e => patch("education", e.target.value)}
            >
              {[
                "Class 10",
                "Class 11–12",
                "College · Year 1",
                "College · Year 2",
                "College · Final year",
                "Graduate / Fresher",
              ].map(s => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
        </div>
        <label className="field-label">
          Career direction
          <select
            className="input"
            value={p.career}
            onChange={e => patch("career", e.target.value)}
          >
            {["I don't know yet", ...careers.map(c => c.title)].map(s => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <label className="field-label">
          Your next goal
          <input
            className="input"
            maxLength={300}
            value={p.goal}
            onChange={e => patch("goal", e.target.value)}
          />
        </label>
        <label className="field-label">
          Skills (separate with commas)
          <input
            className="input"
            value={skillsText}
            onChange={e => setSkillsText(e.target.value)}
          />
        </label>
        <label className="field-label">
          Interests (separate with commas)
          <input
            className="input"
            value={interestsText}
            onChange={e => setInterestsText(e.target.value)}
          />
        </label>
        <label className="field-label">
          Strengths
          <input
            className="input"
            value={p.strengths}
            onChange={e => patch("strengths", e.target.value)}
          />
        </label>
        <label className="field-label">
          What you’d like to grow
          <input
            className="input"
            value={p.growth}
            onChange={e => patch("growth", e.target.value)}
          />
        </label>
        <button className="btn btn-primary" disabled={saving}>
          {saving ? (
            <Loader2 className="spin" size={15} />
          ) : (
            <Check size={15} />
          )}
          Save my profile
        </button>
      </form>
      <aside className="panel profile-aside">
        <div className="avatar">
          {p.name
            .split(" ")
            .map(s => s[0])
            .slice(0, 2)
            .join("")}
        </div>
        <h2>{p.name || "Your next chapter"}</h2>
        <p className="muted">
          {p.education}
          <br />
          {p.career}
        </p>
        <div className="notice-box">
          {signedIn
            ? "Your profile and progress are saved privately to your account."
            : demo
              ? "You’re exploring an example workspace. Personalize it to start from your own interests."
              : "You’re in guest mode. Progress is saved only in this browser. Sign in to save to an account."}
        </div>
        {!signedIn && (
          <button className="btn btn-primary" onClick={onLogin}>
            Sign in to save my journey
            <ArrowRight size={15} />
          </button>
        )}
        <button className="btn btn-secondary" onClick={onAssessment}>
          <Compass size={15} />
          Retake career discovery
        </button>
        {signedIn && (
          <button className="btn btn-quiet" onClick={onLogout}>
            <LogOut size={15} />
            Sign out
          </button>
        )}
        {!signedIn && (
          <button className="btn btn-quiet" onClick={onReset}>
            Reset guest workspace
          </button>
        )}
        {!!state.projectSubmissions?.length && (
          <section className="profile-portfolio">
            <h3>
              <Code2 size={15} />
              Your project portfolio
            </h3>
            <p className="muted">
              Your submitted repositories, ready to share. Links are
              self-reported.
            </p>
            {state.projectSubmissions.map(item => (
              <a
                key={`${item.resourceId}-${item.url}`}
                href={item.url}
                target="_blank"
                rel="noreferrer"
              >
                <span>{item.url.replace("https://github.com/", "")}</span>
                <ExternalLink size={12} />
              </a>
            ))}
          </section>
        )}
        <p className="muted" style={{ fontSize: 10, marginTop: 20 }}>
          Never add sensitive personal information to your profile or mentor
          chats. Career suggestions are educational guidance, not guarantees.
        </p>
      </aside>
    </div>
  );
}
