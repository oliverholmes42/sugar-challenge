import { challenge } from "./challangeConfig.js";
import {
  buildRewardCurve,
  formatDate,
  formatMoney,
  getChallengeState,
  getHypeMessage
} from "./challangeMath.js";

function StatCard({ label, value, detail }) {
  return (
    <article className="card stat-card">
      <p className="stat-label">{label}</p>
      <p className="stat-value">{value}</p>
      {detail ? <p className="stat-detail">{detail}</p> : null}
    </article>
  );
}

function ProgressBar({ current, max }) {
  const percentage = max > 0 ? Math.min((current / max) * 100, 100) : 0;

  return (
    <div className="progress-shell" aria-label="Challenge progress">
      <div className="progress-fill" style={{ width: `${percentage}%` }} />
    </div>
  );
}

function MilestoneGrid({ milestones, currentStreakDays }) {
  const entries = Object.entries(milestones).map(([day, bonus]) => ({
    day: Number(day),
    bonus
  }));

  return (
    <div className="milestone-grid">
      {entries.map((milestone) => {
        const isDone = currentStreakDays >= milestone.day;

        return (
          <div
            className={`milestone-card ${isDone ? "milestone-done" : ""}`}
            key={milestone.day}
          >
            <div className="milestone-topline">
              <strong>Day {milestone.day}</strong>
              <span>{isDone ? "Unlocked" : "Locked"}</span>
            </div>

            <p>{milestone.bonus} kr bonus</p>
          </div>
        );
      })}
    </div>
  );
}

function RewardGraph({ challenge, currentStreakDays, maxActiveWindowDays }) {
  const width = 900;
  const height = 280;
  const padding = 36;

  const curve = buildRewardCurve(challenge, Math.max(maxActiveWindowDays, 1));
  const maxValue = Math.max(...curve.map((point) => point.value), 1);

  const xForDay = (day) => {
    if (maxActiveWindowDays <= 1) return padding;

    return (
      padding +
      ((day - 1) / (maxActiveWindowDays - 1)) * (width - padding * 2)
    );
  };

  const yForValue = (value) => {
    return height - padding - (value / maxValue) * (height - padding * 2);
  };

  const fullPath = curve
    .map((point, index) => {
      const command = index === 0 ? "M" : "L";
      return `${command} ${xForDay(point.day)} ${yForValue(point.value)}`;
    })
    .join(" ");

  const progressCurve = curve.slice(0, currentStreakDays);

  const progressPath = progressCurve
    .map((point, index) => {
      const command = index === 0 ? "M" : "L";
      return `${command} ${xForDay(point.day)} ${yForValue(point.value)}`;
    })
    .join(" ");

  const milestoneDays = Object.keys(challenge.milestones)
    .map(Number)
    .filter((day) => day <= maxActiveWindowDays);

  return (
    <div className="graph-wrap">
      <svg viewBox={`0 0 ${width} ${height}`} role="img">
        <title>Reward curve graph</title>

        <line
          x1={padding}
          y1={padding}
          x2={padding}
          y2={height - padding}
          className="axis"
        />
        <line
          x1={padding}
          y1={height - padding}
          x2={width - padding}
          y2={height - padding}
          className="axis"
        />

        <path d={fullPath} className="graph-line graph-line-full" />

        {progressPath ? (
          <path d={progressPath} className="graph-line graph-line-progress" />
        ) : null}

        {milestoneDays.map((day) => {
          const point = curve[day - 1];
          const isDone = currentStreakDays >= day;

          return (
            <g key={day}>
              <line
                x1={xForDay(day)}
                y1={padding}
                x2={xForDay(day)}
                y2={height - padding}
                className="milestone-line"
              />
              <circle
                cx={xForDay(day)}
                cy={yForValue(point.value)}
                r="7"
                className={isDone ? "dot dot-done" : "dot"}
              />
              <text
                x={xForDay(day)}
                y={height - 10}
                textAnchor="end"
                className="graph-label"
              >
                {day}
              </text>
            </g>
          );
        })}

        <text x="8" y={height - padding + 5} className="graph-label">
          0 kr
        </text>

        <text x="8" y={padding + 5} className="graph-label">
          {Math.round(maxValue)} kr
        </text>

        <text x={padding} y={height - 10} className="graph-label">
          Day 1
        </text>
      </svg>
    </div>
  );
}

function ResetHistory({ resetDates }) {
  if (resetDates.length === 0) {
    return (
      <p className="soft-note">
        No resets yet. The current streak started on the challenge start date.
      </p>
    );
  }

  return (
    <div className="reset-list">
      {resetDates.map((date) => (
        <span className="reset-pill" key={date.toISOString()}>
          Failed: {formatDate(date)}
        </span>
      ))}
    </div>
  );
}

export default function App() {
  const state = getChallengeState(challenge);

  const progressText = `${state.currentStreakDays} of ${state.maxActiveWindowDays} possible streak days completed`;

  const hasNextBonus = state.nextMilestoneDay !== null;

  return (
    <main className="page">
      <section className="hero">
        <div className="hero-badge">{challenge.title}</div>
        <h1>{getHypeMessage(challenge.hypeMessages, state.currentStreakDays)}</h1>
        <p>{challenge.subtitle}</p>
      </section>

      <section className="dashboard-grid">
        <StatCard
          label="Current streak"
          value={`${state.currentStreakDays} days`}
          detail={`Started ${formatDate(state.activeStartDate)}`}
        />

        <StatCard
          label="Earned current pot"
          value={formatMoney(state.currentEarned)}
          detail="This resets to 0 after a failed day"
        />

        <StatCard
          label="Today is worth"
          value={formatMoney(state.todayReward)}
          detail={`Next clean day: ${formatMoney(state.tomorrowReward)}`}
        />

        <StatCard
          label="Max from this restart"
          value={formatMoney(state.maxPossibleFromCurrentRestart)}
          detail={`Original max: ${formatMoney(state.fullChallengeValue)}`}
        />
      </section>

      <section className="content-grid">
        <article className="card wide-card">
          <div className="section-heading">
            <div>
              <h2>Progress</h2>
              <p>{progressText}</p>
            </div>
            <strong>{state.maxActiveWindowDays} days available</strong>
          </div>

          <ProgressBar
            current={state.currentStreakDays}
            max={state.maxActiveWindowDays}
          />
        </article>

        <article className="card wide-card">
          <div className="section-heading">
            <div>
              <h2>Next bonus</h2>
              {hasNextBonus ? (
                <p>
                  Day {state.nextMilestoneDay} unlocks{" "}
                  {state.nextMilestoneBonus} kr.
                </p>
              ) : (
                <p>All available bonuses are unlocked.</p>
              )}
            </div>

            <strong>
              {hasNextBonus
                ? `${state.daysUntilNextBonus} days`
                : "Complete"}
            </strong>
          </div>

          {hasNextBonus ? (
            <p className="big-message">
              {state.daysUntilNextBonus} more sugar-free{" "}
              {state.daysUntilNextBonus === 1 ? "day" : "days"} until the next
              bonus.
            </p>
          ) : (
            <p className="big-message">
              No more bonuses left. Just protect the streak.
            </p>
          )}
        </article>

        <article className="card full-card">
          <div className="section-heading">
            <div>
              <h2>Reward curve</h2>
              <p>
                The pale line is the possible reward path. The bold line is the
                current progress.
              </p>
            </div>
          </div>

          <RewardGraph
            challenge={challenge}
            currentStreakDays={state.currentStreakDays}
            maxActiveWindowDays={state.maxActiveWindowDays}
          />
        </article>

        <article className="card full-card">
          <div className="section-heading">
            <div>
              <h2>Milestones</h2>
              <p>Bonuses unlock based on the current active streak.</p>
            </div>
          </div>

          <MilestoneGrid
            milestones={challenge.milestones}
            currentStreakDays={state.currentStreakDays}
          />
        </article>

        <article className="card full-card">
          <div className="section-heading">
            <div>
              <h2>Reset history</h2>
              <p>
                Each reset marks a failed day. The active streak starts the day
                after the latest reset.
              </p>
            </div>
          </div>

          <ResetHistory resetDates={state.resetDates} />
        </article>

        <article className="card full-card rules-card">
          <h2>The deal</h2>

          <p>
            Every sugar-free day adds to the current streak pot. The first clean
            day starts at <strong>5 kr</strong>. Each successful day increases
            the next daily reward by <strong>2.28%</strong>.
          </p>

          <p>
            Bonus rewards unlock at days <strong>14</strong>,{" "}
            <strong>30</strong>, <strong>60</strong>, and{" "}
            <strong>90</strong>. If sugar wins one day, the pot resets to{" "}
            <strong>0 kr</strong>, but the challenge continues.
          </p>
        </article>
      </section>
    </main>
  );
}