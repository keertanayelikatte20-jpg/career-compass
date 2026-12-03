import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Compass,
  GraduationCap,
  Loader2,
  Sparkles,
  X,
} from "lucide-react";
import { careers, emptyProfile, type Profile } from "@/lib/career";

const headings = [
  "A little about you",
  "What lights you up?",
  "Start with what you know",
  "Where does your curiosity lead?",
  "Make it your journey",
  "Your next chapter starts here",
];
const descriptions = [
  "Your stage is our starting point. There’s no wrong place to begin.",
  "Tell us what you enjoy. You don’t need to have it all figured out.",
  "Every skill counts, including the ones you’re still learning.",
  "Choose a direction to explore, or let us help you discover one.",
  "Small, realistic goals are how big things happen.",
  "Review your profile. We’ll turn it into a practical, step-by-step plan.",
];
function Chips({
  items,
  selected,
  toggle,
}: {
  items: string[];
  selected: string[];
  toggle: (s: string) => void;
}) {
  return (
    <div className="choice-chips">
      {items.map(item => (
        <button
          key={item}
          className={`choice-chip ${selected.includes(item) ? "selected" : ""}`}
          onClick={() => toggle(item)}
        >
          {selected.includes(item) && <Check size={14} />} {item}
        </button>
      ))}
    </div>
  );
}
export default function Onboarding({
  onClose,
  onFinish,
  initial,
}: {
  onClose: () => void;
  onFinish: (p: Profile, useStarter?: boolean) => Promise<void>;
  initial?: Profile;
}) {
  const [step, setStep] = useState(0);
  const [profile, setProfile] = useState<Profile>(
    initial?.name ? initial : { ...emptyProfile }
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  function patch<K extends keyof Profile>(key: K, value: Profile[K]) {
    setProfile(p => ({ ...p, [key]: value }));
  }
  function toggle(key: "interests" | "skills" | "subjects", value: string) {
    setProfile(p => ({
      ...p,
      [key]: p[key].includes(value)
        ? p[key].filter(s => s !== value)
        : [...p[key], value],
    }));
  }
  async function finish(useStarter = false) {
    setBusy(true);
    setError("");
    try {
      await onFinish(profile, useStarter);
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "Could not save your profile. Please try again."
      );
      setBusy(false);
    }
  }
  return (
    <div className="modal-backdrop">
      <section
        className="onboarding panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="onboarding-title"
      >
        <button
          className="icon-button modal-close"
          aria-label="Close onboarding"
          onClick={onClose}
        >
          <X size={20} />
        </button>
        <div className="onboarding-brand">
          <span className="brand-symbol">
            <Compass size={23} />
          </span>
          <strong>PathPilot</strong>
        </div>
        <div className="onboarding-progress">
          {headings.map((_, i) => (
            <span key={i} className={i <= step ? "active" : ""} />
          ))}
        </div>
        <div className="eyebrow">YOUR JOURNEY · STEP {step + 1} OF 6</div>
        <h1 id="onboarding-title">{headings[step]}</h1>
        <p className="muted">{descriptions[step]}</p>
        <div className="onboarding-content">
          {step === 0 && (
            <>
              <label className="field-label">
                What should we call you?
                <input
                  autoFocus
                  className="input"
                  maxLength={70}
                  placeholder="Your first name"
                  value={profile.name}
                  onChange={e => patch("name", e.target.value)}
                />
              </label>
              <label className="field-label">Your education level</label>
              <div className="education-grid">
                {[
                  "Class 10",
                  "Class 11–12",
                  "College · Year 1",
                  "College · Year 2",
                  "College · Final year",
                  "Graduate / Fresher",
                ].map(level => (
                  <button
                    onClick={() => patch("education", level)}
                    key={level}
                    className={`education-option ${profile.education === level ? "selected" : ""}`}
                  >
                    <GraduationCap size={22} />
                    {level}
                    {profile.education === level && <Check size={16} />}
                  </button>
                ))}
              </div>
            </>
          )}
          {step === 1 && (
            <>
              <label className="field-label">I enjoy…</label>
              <Chips
                items={[
                  "Technology",
                  "Art & design",
                  "Problem solving",
                  "Working with people",
                  "Writing",
                  "Business",
                  "Science",
                  "Numbers & finance",
                  "Building things",
                  "Helping others",
                ]}
                selected={profile.interests}
                toggle={s => toggle("interests", s)}
              />
              <label className="field-label spaced">My favorite subjects</label>
              <Chips
                items={[
                  "Computer science",
                  "Mathematics",
                  "Physics",
                  "Biology",
                  "English",
                  "Economics",
                  "Commerce",
                  "Arts",
                  "Social science",
                ]}
                selected={profile.subjects}
                toggle={s => toggle("subjects", s)}
              />
            </>
          )}
          {step === 2 && (
            <>
              <label className="field-label">
                Skills you’ve tried (optional)
              </label>
              <Chips
                items={[
                  "Python",
                  "HTML",
                  "CSS",
                  "JavaScript",
                  "Excel",
                  "Figma",
                  "Writing",
                  "Public speaking",
                  "Research",
                  "Teamwork",
                  "None yet",
                ]}
                selected={profile.skills}
                toggle={s => toggle("skills", s)}
              />
              <label className="field-label spaced">
                Something you’re good at
                <input
                  className="input"
                  placeholder="e.g. explaining ideas, solving puzzles"
                  value={profile.strengths}
                  onChange={e => patch("strengths", e.target.value)}
                />
              </label>
              <label className="field-label">
                Something you’d like to improve
                <input
                  className="input"
                  placeholder="e.g. confidence, coding, communication"
                  value={profile.growth}
                  onChange={e => patch("growth", e.target.value)}
                />
              </label>
            </>
          )}
          {step === 3 && (
            <div className="career-options">
              {["I don't know yet", ...careers.map(c => c.title)].map(c => (
                <button
                  key={c}
                  className={`career-option ${profile.career === c ? "selected" : ""}`}
                  onClick={() => patch("career", c)}
                >
                  <span>
                    {c === "I don't know yet" ? (
                      <Sparkles size={19} />
                    ) : (
                      <Compass size={19} />
                    )}
                    <strong>{c}</strong>
                  </span>
                  {profile.career === c && <Check size={19} />}
                </button>
              ))}
            </div>
          )}
          {step === 4 && (
            <>
              <label className="field-label">
                What would you like to work toward?
                <select
                  className="input"
                  value={profile.goal}
                  onChange={e => patch("goal", e.target.value)}
                >
                  {[
                    "Explore a career that fits me",
                    "Choose my stream or degree",
                    "Build practical skills",
                    "Build my first portfolio",
                    "Land my first internship",
                    "Prepare for my first job",
                  ].map(s => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </label>
              <label className="field-label spaced">
                How do you like working?
                <select
                  className="input"
                  value={profile.workStyle}
                  onChange={e => patch("workStyle", e.target.value)}
                >
                  {[
                    "A mix of solo and teamwork",
                    "Deep focus on my own",
                    "Collaborating with a team",
                    "Hands-on and practical",
                    "Creative and flexible",
                  ].map(s => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </label>
              <div className="gentle-note">
                <Sparkles size={20} />
                <p>
                  You can change your direction anytime. This is a starting
                  point, not a lifelong commitment.
                </p>
              </div>
            </>
          )}
          {step === 5 && (
            <>
              <div className="review-profile">
                <span className="review-icon">
                  <Compass size={34} />
                </span>
                <h2>{profile.name.split(" ")[0] || "Your"}’s next chapter</h2>
                <p className="muted">
                  {profile.education} · {profile.career}
                </p>
                <div className="review-tags">
                  {profile.interests.slice(0, 4).map(s => (
                    <span className="badge" key={s}>
                      {s}
                    </span>
                  ))}
                </div>
                <p>
                  <strong>Your goal</strong>
                  <br />
                  {profile.goal}
                </p>
              </div>
              <div className="gentle-note">
                <Check size={20} />
                <p>
                  A realistic roadmap, a few useful resources, and one clear
                  next step. No overwhelm.
                </p>
              </div>
            </>
          )}
        </div>
        {error && (
          <p role="alert" className="error-note">
            {error}
            <button
              className="text-button"
              style={{ display: "flex", marginTop: 8 }}
              onClick={() => finish(true)}
              disabled={busy}
            >
              Use a starter roadmap instead <ArrowRight size={13} />
            </button>
          </p>
        )}
        <div className="onboarding-footer">
          <button
            className="btn btn-quiet"
            disabled={step === 0 || busy}
            onClick={() => setStep(s => s - 1)}
          >
            <ArrowLeft size={16} />
            Back
          </button>
          <button
            className="btn btn-primary"
            disabled={busy || (step === 0 && !profile.name.trim())}
            onClick={() => (step === 5 ? finish() : setStep(s => s + 1))}
          >
            {busy ? (
              <>
                <Loader2 size={17} className="spin" />
                Creating your roadmap…
              </>
            ) : step === 5 ? (
              <>
                <Sparkles size={17} />
                Create my roadmap
              </>
            ) : (
              <>
                Continue
                <ArrowRight size={17} />
              </>
            )}
          </button>
        </div>
      </section>
    </div>
  );
}
