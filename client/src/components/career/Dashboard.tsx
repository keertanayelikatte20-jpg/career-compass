import {
  ArrowDownToLine,
  ArrowRight,
  BookOpen,
  BriefcaseBusiness,
  Check,
  ChevronRight,
  Circle,
  Code2,
  Compass,
  Flame,
  GraduationCap,
  Lightbulb,
  Play,
  Rocket,
  Sparkles,
  Target,
  Trophy,
  TrendingUp,
} from "lucide-react";
import { getRoadmap, type StudentState } from "@/lib/career";

type Props = {
  state: StudentState;
  demo: boolean;
  navigate: (path: string) => void;
  onToggleTask: (id: string) => void;
  onPersonalize: () => void;
};
const tasks = [
  {
    id: "task-0",
    title: "Practice makes progress",
    detail: "Spend 15 minutes on a coding challenge",
    tag: "15 min",
    icon: Code2,
  },
  {
    id: "task-1",
    title: "Keep your learning streak going",
    detail: "Continue your current learning resource",
    tag: "30 min",
    icon: BookOpen,
  },
  {
    id: "task-2",
    title: "Make something you can show",
    detail: "Add one small feature to your project",
    tag: "25 min",
    icon: Rocket,
  },
];
export default function Dashboard({
  state,
  demo,
  navigate,
  onToggleTask,
  onPersonalize,
}: Props) {
  const { profile, completed } = state;
  const steps = getRoadmap(profile, state.roadmap);
  const finished = steps.filter(s => completed.includes(s.id)).length;
  const progress = Math.round((finished / steps.length) * 100);
  const first = profile.name.split(" ")[0] || "there";
  const allDone = finished === steps.length;
  const active = allDone
    ? steps.length - 1
    : steps.findIndex(step => !completed.includes(step.id));
  return (
    <div className="dashboard-content page-enter">
      <div className="welcome-row">
        <div>
          <div className="eyebrow greeting-kicker">
            A LITTLE PROGRESS, EVERY DAY
          </div>
          <h1>
            Let’s build your next chapter, {first}
            <span className="greeting-period">.</span>
          </h1>
          <p className="muted">
            You don’t need to see the whole path. Just take the next step.
          </p>
        </div>
        <div className="date-chip">
          <span className="date-dot" />
          Your future is in motion
        </div>
      </div>
      <section className="journey-hero">
        <div className="hero-copy">
          <span className="hero-eyebrow">
            <span className="tiny-star">
              <Sparkles size={13} />
            </span>
            YOUR JOURNEY, YOUR PACE
          </span>
          <h2>
            Big dreams.
            <br />
            Small steps. <em>Real progress.</em>
          </h2>
          <p>
            From figuring it out to your first big opportunity.
            <br className="desktop-only" /> We’re here for every step in
            between.
          </p>
          <button
            className="btn btn-primary"
            onClick={() => (demo ? onPersonalize() : navigate("/roadmap"))}
          >
            {demo ? "Find my direction" : "Continue my journey"}
            <ArrowRight size={16} />
          </button>
        </div>
        <div className="hero-art">
          <img
            src="/manus-storage/public/async-images/SLvdUwE5CLqtZKctGkvsZ2/image-1.webp"
            alt="A green path climbing a staircase toward a flag, with a book and plant"
          />
          <span className="hero-art-label">
            <span className="mini-check">
              <Check size={11} />
            </span>
            A future that feels like you
          </span>
        </div>
        <span className="hero-orbit orbit-one" />
        <span className="hero-orbit orbit-two" />
      </section>
      <div className="stats-row">
        <Stat
          label="Roadmap progress"
          value={`${progress}%`}
          sub={`${finished} of ${steps.length} milestones`}
          icon={<Target size={19} />}
          color="mint"
          right={
            <div
              className="mini-ring"
              style={{
                background: `conic-gradient(var(--green) ${progress}%,var(--soft-green) 0)`,
              }}
            >
              <span />
            </div>
          }
        />
        <Stat
          label="Skills in your toolkit"
          value={String(
            profile.skills.filter(s => s !== "None yet").length
          ).padStart(2, "0")}
          sub="A foundation to build on"
          icon={<GraduationCap size={19} />}
          color="lavender"
          right={<TrendingUp size={20} className="stat-trend" />}
        />
        <Stat
          label="Projects completed"
          value={String(
            completed.filter(s => s.startsWith("project-")).length
          ).padStart(2, "0")}
          sub="Ideas turned into action"
          icon={<Code2 size={19} />}
          color="peach"
        />
        <Stat
          label="Today’s momentum"
          value={`${state.tasks.length}/3`}
          sub="Small wins add up"
          icon={<Flame size={19} />}
          color="yellow"
          right={
            <div className="spark-bars">
              <i />
              <i />
              <i />
              <i />
              <i />
            </div>
          }
        />
      </div>
      <div className="dashboard-columns">
        <div className="primary-column">
          <section className="panel roadmap-panel">
            <div className="section-heading">
              <div>
                <h2>
                  Your career roadmap{" "}
                  <span className="badge badge-green">
                    {state.roadmapSource === "ai"
                      ? "AI PERSONALIZED"
                      : "YOUR PACE"}
                  </span>
                </h2>
                <p className="muted">
                  {profile.career === "I don't know yet"
                    ? "A clear path to exploring your possibilities."
                    : `A clear path to becoming a ${profile.career.toLowerCase()}.`}
                </p>
              </div>
              <button
                className="text-button"
                onClick={() => navigate("/roadmap")}
              >
                View roadmap
                <ArrowRight size={15} />
              </button>
            </div>
            <div className="career-goal">
              <span className="goal-icon">
                <Code2 size={23} />
              </span>
              <div>
                <span className="eyebrow">YOUR NORTH STAR</span>
                <strong>
                  {profile.career === "I don't know yet"
                    ? "Discover your direction"
                    : profile.career}
                </strong>
              </div>
              <button
                className="icon-button"
                aria-label="Change your career goal"
                onClick={() => navigate("/discover")}
              >
                <ChevronRight size={18} />
              </button>
            </div>
            <div className="milestone-track">
              {steps
                .slice(Math.max(0, active - 2), Math.max(0, active - 2) + 5)
                .map((s, i) => {
                  const done = completed.includes(s.id);
                  const current = !allDone && s.id === steps[active].id;
                  return (
                    <div
                      key={s.id}
                      className={`milestone ${done ? "done" : ""} ${current ? "current" : ""}`}
                    >
                      <div className="milestone-line" />
                      <span className="milestone-dot">
                        {done ? (
                          <Check size={14} />
                        ) : current ? (
                          <span />
                        ) : (
                          <Circle size={8} />
                        )}
                      </span>
                      <strong>{s.title}</strong>
                      <small>
                        {done ? "Completed" : current ? "Up next" : "Coming up"}
                      </small>
                    </div>
                  );
                })}
            </div>
            <div className="next-step">
              <div className="next-step-icon">
                <Play size={15} fill="currentColor" />
              </div>
              <div>
                <span className="eyebrow">
                  {allDone ? "LOOK HOW FAR YOU’VE COME" : "YOUR NEXT STEP"}
                </span>
                <strong>
                  {allDone
                    ? "Every milestone, completed."
                    : steps[active].title}
                </strong>
                <span className="muted">
                  {steps[active].difficulty}{" "}
                  <span className="separator-dot">·</span> {steps[active].time}
                </span>
              </div>
              <button
                className="btn btn-secondary"
                onClick={() => navigate("/roadmap")}
              >
                Let’s do this
                <ArrowRight size={14} />
              </button>
            </div>
          </section>
          <section className="learning-section">
            <div className="section-heading">
              <div>
                <h2>Pick up a new skill</h2>
                <p className="muted">
                  Handpicked starting points for your next chapter.
                </p>
              </div>
              <button
                className="text-button"
                onClick={() => navigate("/learn")}
              >
                Explore learning
                <ArrowRight size={15} />
              </button>
            </div>
            <div className="dashboard-courses">
              <button
                className="mini-course panel"
                onClick={() => navigate("/learn")}
              >
                <div className="course-visual code-visual">
                  <div className="code-window">
                    <div className="window-dots">
                      <i />
                      <i />
                      <i />
                    </div>
                    <Code2 size={43} />
                    <div className="code-lines">
                      <span />
                      <span />
                      <span />
                    </div>
                  </div>
                  <span className="visual-floating">&lt;/&gt;</span>
                  <span className="course-price">Free</span>
                </div>
                <div className="mini-course-body">
                  <span className="eyebrow">
                    FREECODECAMP <span>·</span> BEGINNER
                  </span>
                  <h3>Responsive Web Design</h3>
                  <p className="muted">
                    Build a solid foundation in HTML & CSS.
                  </p>
                  <div className="course-bottom">
                    <span>
                      <BookOpen size={13} />
                      Self-paced
                    </span>
                    <span className="course-link">
                      Explore course
                      <ArrowRight size={13} />
                    </span>
                  </div>
                </div>
              </button>
              <button
                className="mini-course panel"
                onClick={() => navigate("/learn")}
              >
                <div className="course-visual python-visual">
                  <div className="python-mark">
                    <span>Py</span>
                    <i />
                  </div>
                  <span className="floating-bracket">{`{ }`}</span>
                  <span className="course-price">Free audit</span>
                </div>
                <div className="mini-course-body">
                  <span className="eyebrow">
                    HARVARD <span>·</span> BEGINNER
                  </span>
                  <h3>CS50: Computer Science</h3>
                  <p className="muted">
                    Think computationally. Build confidently.
                  </p>
                  <div className="course-bottom">
                    <span>
                      <BookOpen size={13} />
                      Self-paced
                    </span>
                    <span className="course-link">
                      Explore course
                      <ArrowRight size={13} />
                    </span>
                  </div>
                </div>
              </button>
            </div>
          </section>
          <div className="small-encouragement">
            <Lightbulb size={19} />
            <p>
              Your path doesn’t have to look like anyone else’s.{" "}
              <strong>Keep going at your pace.</strong>
            </p>
            <span>YOU’VE GOT THIS</span>
          </div>
        </div>
        <aside className="secondary-column">
          <section className="panel daily-panel">
            <div className="section-heading">
              <h2>Today’s small wins</h2>
              <span className="badge">{state.tasks.length}/3 done</span>
            </div>
            <p className="muted">A little focus goes a long way.</p>
            <div className="daily-tasks">
              {tasks.map(t => {
                const done = state.tasks.includes(t.id);
                return (
                  <button
                    key={t.id}
                    className={`daily-task ${done ? "checked" : ""}`}
                    onClick={() => onToggleTask(t.id)}
                  >
                    <span className="task-check">
                      {done && <Check size={12} />}
                    </span>
                    <div>
                      <strong>{t.title}</strong>
                      <p>{t.detail}</p>
                      <span className="task-time">
                        <t.icon size={11} />
                        {t.tag}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
            <div className="daily-bottom">
              <div className="progress-bar">
                <span style={{ width: `${(state.tasks.length / 3) * 100}%` }} />
              </div>
              <span>
                {state.tasks.length === 3
                  ? "All done. Celebrate your progress!"
                  : "One step closer to where you want to be."}
              </span>
            </div>
          </section>
          <section className="mentor-card">
            <span className="mentor-icon">
              <Sparkles size={23} />
            </span>
            <span className="badge mentor-badge">YOUR PERSONAL GUIDE</span>
            <h2>
              A little clarity.
              <br />
              Whenever you need it.
            </h2>
            <p>
              Big questions or small doubts—your AI career mentor is here to
              help you find your next step.
            </p>
            <button
              className="btn btn-mentor"
              onClick={() => navigate("/mentor")}
            >
              Let’s talk it through
              <ArrowRight size={15} />
            </button>
            <span className="mentor-spark spark-one">✧</span>
            <span className="mentor-spark spark-two">✧</span>
          </section>
          <section className="panel opportunity-panel">
            <div className="section-heading">
              <h2>Open new doors</h2>
              <span className="opportunity-dot" />
            </div>
            <p className="muted">Good places to find your next opportunity.</p>
            <button
              className="opportunity-row"
              onClick={() => navigate("/internships")}
            >
              <span className="opportunity-icon mint">
                <BriefcaseBusiness size={19} />
              </span>
              <div>
                <strong>Find an internship</strong>
                <small>Put your skills into practice</small>
              </div>
              <ChevronRight size={16} />
            </button>
            <button
              className="opportunity-row"
              onClick={() => navigate("/hackathons")}
            >
              <span className="opportunity-icon peach">
                <Trophy size={19} />
              </span>
              <div>
                <strong>Build with a community</strong>
                <small>Explore hackathons & challenges</small>
              </div>
              <ChevronRight size={16} />
            </button>
            <div className="source-note">
              Real source directories. No made-up listings.
            </div>
          </section>
        </aside>
      </div>
      <section
        className="achievement-strip panel"
        aria-label="Your achievements"
      >
        <div>
          <div className="eyebrow">MILESTONE MOMENTS</div>
          <strong>Your small wins, adding up.</strong>
        </div>
        {[
          {
            name: "Direction discovered",
            done: profile.career !== "I don't know yet",
            icon: Compass,
          },
          { name: "First milestone", done: finished > 0, icon: Target },
          {
            name: "Project builder",
            done: completed.some(s => s.startsWith("project-")),
            icon: Trophy,
          },
        ].map(a => (
          <span
            key={a.name}
            className={`achievement-item ${a.done ? "earned" : ""}`}
          >
            <a.icon size={17} />
            <span>
              {a.name}
              <small>{a.done ? "Unlocked" : "Your next small win"}</small>
            </span>
            {a.done && <Check size={12} />}
          </span>
        ))}
      </section>
      <footer className="dashboard-footer">
        <span>Made for your next chapter.</span>
        <span>Learn a little. Build a little. Grow a lot.</span>
        <span>PathPilot © {new Date().getFullYear()}</span>
      </footer>
    </div>
  );
}
function Stat({
  label,
  value,
  sub,
  icon,
  color,
  right,
}: {
  label: string;
  value: string;
  sub: string;
  icon: React.ReactNode;
  color: string;
  right?: React.ReactNode;
}) {
  return (
    <section className="stat-card panel">
      <div className="stat-top">
        <span className={`stat-icon ${color}`}>{icon}</span>
        <span>{label}</span>
      </div>
      <div className="stat-main">
        <strong>{value}</strong>
        {right}
      </div>
      <small>{sub}</small>
    </section>
  );
}
