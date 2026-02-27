// ─────────────────────────────────────────────────────────────────────────────
//  Scoreboard.jsx  –  Game-over screen with animated score reveal,
//                     accuracy rings, and persistent high-score tracking
// ─────────────────────────────────────────────────────────────────────────────
import { useState, useEffect } from "react";

const FONT   = "'Cinzel', 'Palatino Linotype', serif";
const FONT_B = "'Crimson Text', 'Georgia', serif";

/* ── Persistent high score using localStorage ─────────────────────────────── */
function getHighScore() {
  try { return parseInt(localStorage.getItem("wtd_highscore") ?? "0", 10); } catch { return 0; }
}
function setHighScore(s) {
  try { localStorage.setItem("wtd_highscore", String(s)); } catch {}
}

/* ── Stat Ring ───────────────────────────────────────────────────────────── */
function StatRing({ value, max = 100, label, color, suffix = "%" }) {
  const [anim, setAnim] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => setAnim(value), 300);
    return () => clearTimeout(t);
  }, [value]);

  const r    = 40;
  const circ = 2 * Math.PI * r;
  const pct  = Math.min(anim / max, 1);

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
      <svg width="100" height="100" viewBox="0 0 100 100">
        <circle cx="50" cy="50" r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="8" />
        <circle
          cx="50" cy="50" r={r}
          fill="none"
          stroke={color}
          strokeWidth="8"
          strokeDasharray={circ}
          strokeDashoffset={circ * (1 - pct)}
          strokeLinecap="round"
          transform="rotate(-90 50 50)"
          style={{ transition: "stroke-dashoffset 1.2s cubic-bezier(0.34,1.56,0.64,1)" }}
        />
        <text x="50" y="50" textAnchor="middle" dominantBaseline="central"
          fill={color} fontFamily={FONT} fontSize="14" fontWeight="700">
          {Math.round(anim)}{suffix}
        </text>
      </svg>
      <span style={{ fontFamily: FONT, fontSize: "0.65rem", color: "#6b7280", letterSpacing: "0.14em", textTransform: "uppercase" }}>
        {label}
      </span>
    </div>
  );
}

/* ── Animated score number ───────────────────────────────────────────────── */
function AnimatedScore({ target }) {
  const [displayed, setDisplayed] = useState(0);

  useEffect(() => {
    const steps = 40;
    const inc   = Math.ceil(target / steps);
    let cur     = 0;
    const t = setInterval(() => {
      cur = Math.min(cur + inc, target);
      setDisplayed(cur);
      if (cur >= target) clearInterval(t);
    }, 40);
    return () => clearInterval(t);
  }, [target]);

  return (
    <span style={{
      fontFamily: FONT,
      fontSize: "clamp(3rem, 10vw, 5.5rem)",
      fontWeight: 900,
      background: "linear-gradient(135deg, #ffd700 0%, #ff8c00 60%, #ef4444 100%)",
      WebkitBackgroundClip: "text",
      WebkitTextFillColor: "transparent",
      backgroundClip: "text",
      lineHeight: 1,
    }}>
      {displayed.toLocaleString()}
    </span>
  );
}

/* ── Grade banner ────────────────────────────────────────────────────────── */
function GradeBanner({ accuracy, wave }) {
  const grade = accuracy >= 90 ? { label: "S", color: "#ffd700", msg: "Outstanding Scholar!" }
    : accuracy >= 75  ? { label: "A", color: "#10b981", msg: "Excellent Defender!"  }
    : accuracy >= 60  ? { label: "B", color: "#3b82f6", msg: "Good Effort!"         }
    : accuracy >= 40  ? { label: "C", color: "#f59e0b", msg: "Keep Practicing!"     }
    :                   { label: "D", color: "#ef4444", msg: "Study Harder!"         };

  return (
    <div style={{
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      gap: 6,
    }}>
      <div style={{
        width: 80,
        height: 80,
        borderRadius: "50%",
        border: `3px solid ${grade.color}`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: FONT,
        fontSize: "2.5rem",
        fontWeight: 900,
        color: grade.color,
        boxShadow: `0 0 24px ${grade.color}66`,
        background: `${grade.color}11`,
        animation: "gradePop 0.8s 0.5s cubic-bezier(0.34,1.56,0.64,1) both",
      }}>
        {grade.label}
      </div>
      <span style={{ fontFamily: FONT_B, fontSize: "1rem", color: grade.color, fontStyle: "italic" }}>
        {grade.msg}
      </span>
    </div>
  );
}

/* ── High Score Table ────────────────────────────────────────────────────── */
function HighScoreTable({ currentScore }) {
  const [scores, setScores] = useState([]);

  useEffect(() => {
    try {
      const raw  = JSON.parse(localStorage.getItem("wtd_scores") ?? "[]");
      const next = [{ score: currentScore, date: new Date().toLocaleDateString() }, ...raw]
        .sort((a, b) => b.score - a.score)
        .slice(0, 5);
      localStorage.setItem("wtd_scores", JSON.stringify(next));
      setScores(next);
    } catch {
      setScores([{ score: currentScore, date: "Today" }]);
    }
  }, [currentScore]);

  return (
    <div style={styles.hsTable}>
      <div style={styles.hsTitle}>🏆 Top Scores</div>
      {scores.map((s, i) => (
        <div key={i} style={{
          ...styles.hsRow,
          background: s.score === currentScore && i === 0 ? "rgba(255,215,0,0.08)" : "transparent",
          borderColor: s.score === currentScore && i === 0 ? "rgba(255,215,0,0.25)" : "rgba(255,255,255,0.06)",
        }}>
          <span style={styles.hsRank}>
            {i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : `#${i + 1}`}
          </span>
          <span style={styles.hsScore}>{s.score.toLocaleString()}</span>
          <span style={styles.hsDate}>{s.date}</span>
        </div>
      ))}
    </div>
  );
}

/* ── Scoreboard Main ─────────────────────────────────────────────────────── */
export default function Scoreboard({ score, wave, streak, accuracy, onRestart, onMenu }) {
  const prevHigh = getHighScore();
  const isNewHigh = score > prevHigh;
  if (isNewHigh) setHighScore(score);

  return (
    <div style={styles.page}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;700;900&family=Crimson+Text:ital,wght@0,400;0,600;1,400&display=swap');
        @keyframes gradePop { from { transform:scale(0); opacity:0; } to { transform:scale(1); opacity:1; } }
        @keyframes fadeSlide { from { opacity:0; transform:translateY(20px); } to { opacity:1; transform:none; } }
        * { box-sizing:border-box; margin:0; padding:0; }
      `}</style>

      <div style={styles.content}>
        {/* Game over header */}
        <div style={{ animation: "fadeSlide 0.5s ease both", textAlign: "center" }}>
          <div style={{ fontSize: "3rem", marginBottom: 8 }}>
            {wave <= 2 ? "💀" : wave <= 5 ? "⚔️" : "🏰"}
          </div>
          <h1 style={styles.gameOver}>
            {wave <= 2 ? "Castle Fallen" : wave <= 5 ? "Brave Defense" : "Legendary Battle"}
          </h1>
          {isNewHigh && (
            <div style={styles.newHighBadge}>🌟 NEW HIGH SCORE!</div>
          )}
        </div>

        {/* Score */}
        <div style={{ animation: "fadeSlide 0.5s 0.1s ease both", textAlign: "center" }}>
          <div style={{ fontFamily: FONT, fontSize: "0.7rem", color: "#6b7280", letterSpacing: "0.2em", textTransform: "uppercase", marginBottom: 4 }}>
            Final Score
          </div>
          <AnimatedScore target={score} />
        </div>

        {/* Stats row */}
        <div style={{ ...styles.statsRow, animation: "fadeSlide 0.5s 0.2s ease both" }}>
          <StatRing value={accuracy} max={100} label="Accuracy" color="#10b981" suffix="%" />
          <GradeBanner accuracy={accuracy} wave={wave} />
          <StatRing value={wave}     max={10}  label="Wave"     color="#7c3aed" suffix="" />
        </div>

        {/* Detail chips */}
        <div style={{ ...styles.chipRow, animation: "fadeSlide 0.5s 0.3s ease both" }}>
          <div style={styles.chip}>
            <span style={styles.chipIcon}>🌊</span>
            <span style={styles.chipLabel}>Waves Survived</span>
            <span style={styles.chipVal}>{wave}</span>
          </div>
          <div style={styles.chip}>
            <span style={styles.chipIcon}>🔥</span>
            <span style={styles.chipLabel}>Best Streak</span>
            <span style={styles.chipVal}>{streak}×</span>
          </div>
          <div style={styles.chip}>
            <span style={styles.chipIcon}>🎯</span>
            <span style={styles.chipLabel}>Accuracy</span>
            <span style={styles.chipVal}>{accuracy}%</span>
          </div>
        </div>

        {/* High score table */}
        <div style={{ animation: "fadeSlide 0.5s 0.35s ease both", width: "100%" }}>
          <HighScoreTable currentScore={score} />
        </div>

        {/* Actions */}
        <div style={{ ...styles.actionsRow, animation: "fadeSlide 0.5s 0.4s ease both" }}>
          <button style={styles.btnPrimary} onClick={onRestart}>
            🔁 Play Again
          </button>
          <button style={styles.btnSecondary} onClick={onMenu}>
            🏠 Main Menu
          </button>
        </div>
      </div>
    </div>
  );
}

/* ── Styles ──────────────────────────────────────────────────────────────── */
const styles = {
  page: {
    minHeight: "100vh",
    background: "radial-gradient(ellipse at top, #0d1b2a, #050d14)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "40px 20px",
  },
  content: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 28,
    maxWidth: 560,
    width: "100%",
  },
  gameOver: {
    fontFamily: FONT,
    fontSize: "clamp(2rem, 6vw, 3rem)",
    fontWeight: 900,
    background: "linear-gradient(135deg, #ffd700, #ff8c00)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
    backgroundClip: "text",
  },
  newHighBadge: {
    display: "inline-block",
    marginTop: 10,
    fontFamily: FONT,
    fontSize: "0.78rem",
    letterSpacing: "0.16em",
    color: "#ffd700",
    background: "rgba(255,215,0,0.1)",
    border: "1px solid rgba(255,215,0,0.35)",
    borderRadius: 6,
    padding: "5px 18px",
    animation: "gradePop 0.8s ease both",
  },
  statsRow: {
    display: "flex",
    gap: 28,
    alignItems: "center",
    justifyContent: "center",
    flexWrap: "wrap",
  },
  chipRow: {
    display: "flex",
    gap: 14,
    flexWrap: "wrap",
    justifyContent: "center",
    width: "100%",
  },
  chip: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 4,
    background: "rgba(255,255,255,0.04)",
    border: "1px solid rgba(255,255,255,0.08)",
    borderRadius: 10,
    padding: "14px 22px",
    minWidth: 110,
  },
  chipIcon: { fontSize: "1.5rem" },
  chipLabel: { fontFamily: FONT, fontSize: "0.6rem", color: "#6b7280", letterSpacing: "0.12em", textTransform: "uppercase" },
  chipVal: { fontFamily: FONT, fontSize: "1.3rem", fontWeight: 700, color: "#e2d9c8" },
  hsTable: {
    background: "rgba(255,255,255,0.03)",
    border: "1px solid rgba(255,255,255,0.08)",
    borderRadius: 12,
    padding: "20px 24px",
    display: "flex",
    flexDirection: "column",
    gap: 8,
    width: "100%",
  },
  hsTitle: {
    fontFamily: FONT,
    fontSize: "0.8rem",
    letterSpacing: "0.14em",
    color: "#6b7280",
    textTransform: "uppercase",
    marginBottom: 4,
  },
  hsRow: {
    display: "flex",
    alignItems: "center",
    gap: 14,
    padding: "9px 12px",
    border: "1px solid",
    borderRadius: 7,
    transition: "background 0.3s",
  },
  hsRank:  { fontFamily: FONT, fontSize: "0.9rem", minWidth: 32, textAlign: "center" },
  hsScore: { fontFamily: FONT, fontSize: "1.1rem", fontWeight: 700, color: "#ffd700", flex: 1 },
  hsDate:  { fontFamily: FONT_B, fontSize: "0.8rem", color: "#6b7280" },
  actionsRow: { display: "flex", gap: 14, flexWrap: "wrap", justifyContent: "center" },
  btnPrimary: {
    padding: "14px 36px",
    background: "linear-gradient(135deg, #b45309, #92400e)",
    border: "none",
    borderRadius: 8,
    color: "#fef3c7",
    fontFamily: FONT,
    fontSize: "0.95rem",
    fontWeight: 700,
    letterSpacing: "0.12em",
    cursor: "pointer",
    boxShadow: "0 4px 20px rgba(180,83,9,0.4)",
    textTransform: "uppercase",
    transition: "transform 0.1s",
  },
  btnSecondary: {
    padding: "14px 32px",
    background: "transparent",
    border: "2px solid rgba(255,255,255,0.15)",
    borderRadius: 8,
    color: "#9ca3af",
    fontFamily: FONT,
    fontSize: "0.9rem",
    letterSpacing: "0.1em",
    cursor: "pointer",
    textTransform: "uppercase",
  },
};