// ─────────────────────────────────────────────────────────────────────────────
//  GameScreen.jsx  –  Tower-Click Castle Defense core loop
//  Mechanic: ONE enemy highlighted with red targeting ring at a time.
//  4 answer words shown on clickable AnswerTower buttons at bottom.
//  Click the tower whose word matches the targeted enemy's prompt.
//  Correct → projectile fires, damage dealt, target advances.
//  Wrong   → misfire, streak resets.
// ─────────────────────────────────────────────────────────────────────────────
import { useState, useEffect, useRef, useCallback } from "react";
import HUD              from "../towers/HUD";
import EnemyLane        from "../towers/EnemyLane";
import Castle           from "../towers/Castle";
import BattlefieldBackground from "../towers/BattlefieldBackground";
import { AnswerTower, GameProjectile } from "../towers/Tower";
import WaveAnnouncer    from "../cooldowns/WaveAnnouncer";
import { useHitEffects } from "../cooldowns/HitEffect";
import soundManager     from "../cooldowns/SoundManager";
import {
  getWaveConfig, GAME_CONSTANTS, getTowerLevel,
  ABILITIES, pickWaveQuestions, buildSlots,
} from "../effects/gameData";

const FONT = "'Cinzel', 'Palatino Linotype', serif";
const BASE_SPEED = 0.16;
let enemyIdCounter = 0;

/* ─── Enemy type pool ──────────────────────────────────────────────────── */
const ENEMY_POOL = [
  { id:"goblin",   emoji:"👺", label:"Goblin",      hp:1, speed:1.0, color:"#4ade80", size:1.0,  points:50,  deathStyle:"burst",   walkStyle:"hop"    },
  { id:"skeleton", emoji:"💀", label:"Skeleton",    hp:1, speed:1.3, color:"#e2e8f0", size:1.0,  points:70,  deathStyle:"collapse",walkStyle:"shuffle" },
  { id:"troll",    emoji:"👹", label:"Troll",       hp:2, speed:0.7, color:"#f97316", size:1.2,  points:120, deathStyle:"fade",    walkStyle:"stomp"   },
  { id:"dragon",   emoji:"🐉", label:"Dragon",      hp:3, speed:0.5, color:"#ef4444", size:1.3,  points:200, deathStyle:"explode", walkStyle:"crawl"   },
  { id:"witch",    emoji:"🧙", label:"Witch",       hp:2, speed:1.1, color:"#a855f7", size:1.0,  points:150, deathStyle:"fade",    walkStyle:"glide"   },
  { id:"orc",      emoji:"👾", label:"Orc Warrior", hp:2, speed:0.9, color:"#65a30d", size:1.1,  points:130, deathStyle:"burst",   walkStyle:"stomp"   },
  { id:"banshee",  emoji:"👻", label:"Banshee",     hp:1, speed:1.5, color:"#c4b5fd", size:0.9,  points:90,  deathStyle:"fade",    walkStyle:"float"   },
  { id:"werewolf", emoji:"🐺", label:"Werewolf",    hp:3, speed:1.2, color:"#78716c", size:1.15, points:180, deathStyle:"burst",   walkStyle:"stomp"   },
];
const BOSS_POOL = [
  { id:"goblin_king", emoji:"👑", label:"Goblin King", hp:5,  speed:0.65, color:"#fbbf24", size:1.8, points:600,  deathStyle:"explode", walkStyle:"stomp", isBoss:true },
  { id:"lich_lord",   emoji:"☠️",  label:"Lich Lord",   hp:7,  speed:0.5,  color:"#818cf8", size:1.9, points:900,  deathStyle:"implode", walkStyle:"float", isBoss:true },
  { id:"dark_dragon", emoji:"🔥", label:"Dark Dragon",  hp:10, speed:0.4,  color:"#ef4444", size:2.2, points:1500, deathStyle:"explode", walkStyle:"crawl", isBoss:true },
];

function pickEnemyType(waveNum, isBoss) {
  if (isBoss) {
    if (waveNum >= 10) return { ...BOSS_POOL[2], maxHp: BOSS_POOL[2].hp };
    if (waveNum >= 8)  return { ...BOSS_POOL[1], maxHp: BOSS_POOL[1].hp };
    return { ...BOSS_POOL[0], maxHp: BOSS_POOL[0].hp };
  }
  const pool = waveNum <= 2 ? ENEMY_POOL.slice(0,2)
             : waveNum <= 4 ? ENEMY_POOL.slice(0,4)
             : waveNum <= 7 ? ENEMY_POOL.slice(0,7)
             : ENEMY_POOL;
  const t = pool[Math.floor(Math.random() * pool.length)];
  return { ...t, maxHp: t.hp };
}

function makeEnemy(waveNum, isBoss, question) {
  const type = pickEnemyType(waveNum, isBoss);
  return {
    id       : ++enemyIdCounter,
    type,
    hp       : type.hp,
    maxHp    : type.hp,
    position : 100,
    frozen   : false,
    prompt   : question?.prompt   ?? "???",
    answer   : question?.answer   ?? "",
    category : question?.category ?? "definition",
  };
}

/* ─── Floating damage number ───────────────────────────────────────────── */
let dmgIdCounter = 0;
function DamageNumber({ x, y, value, correct, onDone }) {
  useEffect(() => { const t = setTimeout(onDone, 1000); return () => clearTimeout(t); }, [onDone]);
  return (
    <div style={{
      position: "fixed", left: x, top: y, transform: "translateX(-50%)",
      fontFamily: FONT, fontSize: correct ? "1.5rem" : "1.1rem",
      fontWeight: 900, color: correct ? "#10b981" : "#ef4444",
      textShadow: correct ? "0 0 12px #10b981" : "0 0 8px #ef4444",
      pointerEvents: "none", zIndex: 300, animation: "dmgFloat 1s ease-out forwards",
      whiteSpace: "nowrap",
    }}>
      {correct ? `+${value}` : "MISS!"}
    </div>
  );
}

/* ─── Main Game Screen ──────────────────────────────────────────────────── */
export default function GameScreen({ onGameOver, onExit, mapId = "grasslands" }) {
  const [wave,         setWave]        = useState(1);
  const [phase,        setPhase]       = useState("announce");
  const [lives,        setLives]       = useState(GAME_CONSTANTS.LIVES_START);
  const [score,        setScore]       = useState(0);
  const [streak,       setStreak]      = useState(0);
  const [enemies,      setEnemies]     = useState([]);
  const [dyingEnemies, setDyingEnemies]= useState([]);
  const [shieldActive, setShieldActive]= useState(false);
  const [abilityCds,   setAbilityCds]  = useState({ freeze:0, storm:0, shield:0 });
  const [targetIdx,    setTargetIdx]   = useState(0);
  const [slotWords,    setSlotWords]   = useState([]);
  const [lastClicked,  setLastClicked] = useState(null);
  const [clickResult,  setClickResult] = useState(null);
  const [shotAnim,     setShotAnim]    = useState(false);
  const [shake,        setShake]       = useState(false);
  const [dmgNums,      setDmgNums]     = useState([]);
  const [feedback,     setFeedback]    = useState(null);
  const [totalAns,     setTotalAns]    = useState(0);
  const [totalCor,     setTotalCor]    = useState(0);

  const waveRef    = useRef(1);
  const livesRef   = useRef(GAME_CONSTANTS.LIVES_START);
  const phaseRef   = useRef("announce");
  const shieldRef  = useRef(false);
  const scoreRef   = useRef(0);
  const streakRef  = useRef(0);
  const taRef      = useRef(0);
  const tcRef      = useRef(0);
  const spawnCount = useRef(0);
  const spawnTimer = useRef(null);
  const moveTimer  = useRef(null);
  const waveQsRef  = useRef([]);
  const qIdxRef    = useRef(0);

  const { spawnEffect, EffectsLayer } = useHitEffects();
  const towerLevel = getTowerLevel(streak);

  /* ── helpers ─────────────────────────────────────────────────────────── */
  const showFeedback = useCallback((text, type, ms = 1800) => {
    setFeedback({ text, type });
    setTimeout(() => setFeedback(null), ms);
  }, []);

  const triggerShake = useCallback((hard = false) => {
    setShake(hard ? "hard" : "soft");
    setTimeout(() => setShake(false), hard ? 600 : 350);
  }, []);

  const spawnDmg = useCallback((x, y, value, correct) => {
    const id = ++dmgIdCounter;
    setDmgNums(p => [...p, { id, x, y, value, correct }]);
  }, []);

  const doSlots = useCallback((enemyList, tIdx) => {
    const tgt = enemyList[tIdx];
    if (!tgt) { setSlotWords([]); return; }
    setSlotWords(buildSlots(tgt.answer));
  }, []);

  /* ── ability cooldown tick ────────────────────────────────────────────── */
  useEffect(() => {
    const t = setInterval(() => {
      setAbilityCds(prev => {
        const u = { ...prev };
        let changed = false;
        ABILITIES.forEach(a => { if (u[a.id] > 0) { u[a.id] = Math.max(0, u[a.id] - 200); changed = true; } });
        return changed ? u : prev;
      });
    }, 200);
    return () => clearInterval(t);
  }, []);

  /* ── wave clear check ────────────────────────────────────────────────── */
  const checkWaveDone = useCallback((liveEnemies) => {
    const cfg   = getWaveConfig(waveRef.current);
    const total = cfg.enemyCount ?? cfg.count ?? 5;
    if (spawnCount.current >= total && liveEnemies.length === 0 && phaseRef.current === "spawning") {
      clearInterval(spawnTimer.current);
      clearInterval(moveTimer.current);
      phaseRef.current = "waveEnd";
      setPhase("waveEnd");
      soundManager.playWaveComplete();
    }
  }, []);

  /* ── enemy movement tick ─────────────────────────────────────────────── */
  const startMoveTicker = useCallback(() => {
    clearInterval(moveTimer.current);
    moveTimer.current = setInterval(() => {
      if (["announce","waveEnd","paused"].includes(phaseRef.current)) return;
      setEnemies(prev => {
        const next = [];
        for (const e of prev) {
          if (e.frozen) { next.push(e); continue; }
          const cfg = getWaveConfig(waveRef.current);
          const spd = BASE_SPEED * (cfg.speedMultiplier ?? 1) * e.type.speed;
          const np  = e.position - spd;
          if (np <= 8) {
            if (shieldRef.current) {
              shieldRef.current = false;
              setShieldActive(false);
              showFeedback("🛡️ Shield blocked the hit!", "shield");
            } else {
              livesRef.current = Math.max(0, livesRef.current - 1);
              setLives(livesRef.current);
              setStreak(0); streakRef.current = 0;
              triggerShake(true);
              soundManager.playCastleHit();
              showFeedback(`💔 Enemy reached the castle! (${livesRef.current} lives left)`, "damage");
              if (livesRef.current <= 0) {
                clearInterval(spawnTimer.current);
                clearInterval(moveTimer.current);
                const acc = taRef.current > 0 ? Math.round((tcRef.current / taRef.current) * 100) : 0;
                setTimeout(() => onGameOver(scoreRef.current, waveRef.current, streakRef.current, acc), 400);
              }
            }
            setDyingEnemies(d => [...d, { ...e, position: 8 }]);
          } else {
            next.push({ ...e, position: np });
          }
        }
        if (next.length > 0) setTargetIdx(ti => Math.min(ti, next.length - 1));
        return next;
      });
    }, GAME_CONSTANTS.TICK_MS);
  }, [showFeedback, triggerShake, onGameOver]);

  /* ── spawn enemies ───────────────────────────────────────────────────── */
  const startSpawning = useCallback((wn) => {
    const cfg   = getWaveConfig(wn);
    const total = cfg.enemyCount ?? cfg.count ?? 5;
    spawnCount.current = 0;
    clearInterval(spawnTimer.current);
    const qs = pickWaveQuestions(wn, total + 2);
    waveQsRef.current = qs;
    qIdxRef.current = 0;
    const interval = cfg.spawnIntervalMs ?? cfg.spawnMs ?? 2500;
    spawnTimer.current = setInterval(() => {
      if (spawnCount.current >= total) { clearInterval(spawnTimer.current); return; }
      const isBoss = (cfg.isBossWave ?? false) && spawnCount.current === 0;
      const q = qs[qIdxRef.current % qs.length];
      qIdxRef.current++;
      const enemy = makeEnemy(wn, isBoss, q);
      spawnCount.current++;
      if (isBoss) soundManager.playBossAppear();
      setEnemies(prev => {
        const updated = [...prev, enemy];
        if (prev.length === 0) { setTargetIdx(0); doSlots(updated, 0); }
        return updated;
      });
    }, interval);
  }, [doSlots]);

  /* ── announce done ───────────────────────────────────────────────────── */
  const handleAnnounceDone = useCallback(() => {
    phaseRef.current = "spawning";
    setPhase("spawning");
    startMoveTicker();
    startSpawning(waveRef.current);
  }, [startMoveTicker, startSpawning]);

  /* ── tower click ─────────────────────────────────────────────────────── */
  const handleTowerClick = useCallback((idx, word) => {
    if (clickResult) return;
    setLastClicked(idx);
    setEnemies(prev => {
      const safeIdx  = Math.min(targetIdx, prev.length - 1);
      const tgt      = prev[safeIdx];
      if (!tgt) return prev;
      const isCorrect = word === tgt.answer;
      taRef.current++;
      setTotalAns(n => n + 1);
      setClickResult(isCorrect ? "correct" : "wrong");

      if (isCorrect) {
        tcRef.current++;
        setTotalCor(n => n + 1);
        setShotAnim(true);
        setTimeout(() => setShotAnim(false), 600);
        soundManager.playTowerFire(towerLevel.projectile);

        const damage = towerLevel.level >= 3 ? 2 : 1;
        const mult   = 1 + Math.floor(streakRef.current / 3) * 0.5;
        const newHp  = tgt.hp - damage;
        const killed = newHp <= 0;
        const earned = Math.round(tgt.type.points * (killed ? 1 : 0.35) * mult);
        scoreRef.current += earned;
        setScore(s => s + earned);
        streakRef.current++;
        setStreak(s => {
          const ns = s + 1;
          if (ns === 3 || ns === 6 || ns === 10) soundManager.playComboMilestone(Math.floor(ns / 3) - 1);
          return ns;
        });

        const hitX = (tgt.position / 100) * window.innerWidth;
        const hitY = window.innerHeight * 0.56;
        spawnDmg(hitX, hitY - 40, earned, true);
        spawnEffect(hitX, hitY, killed ? (tgt.type.isBoss ? "boss_kill" : "kill") : "hit");
        if (killed) {
          triggerShake(tgt.type.isBoss);
          soundManager.playEnemyDie(tgt.type.deathStyle);
        }
        showFeedback(killed ? `💥 ${tgt.type.label} defeated! +${earned}` : `✅ Hit! +${earned}`, "correct", 900);

        let updated;
        if (killed) {
          updated = prev.filter(e => e.id !== tgt.id);
          setDyingEnemies(d => [...d, { ...tgt }]);
        } else {
          updated = prev.map(e => e.id === tgt.id ? { ...e, hp: newHp } : e);
        }

        setTimeout(() => {
          setLastClicked(null);
          setClickResult(null);
          if (updated.length > 0) {
            const ni = killed
              ? Math.min(safeIdx, updated.length - 1)
              : (safeIdx + 1) % updated.length;
            setTargetIdx(ni);
            doSlots(updated, ni);
          } else {
            doSlots([], 0);
          }
          checkWaveDone(updated);
        }, 700);

        return updated;
      } else {
        soundManager.playWrong();
        streakRef.current = 0;
        setStreak(0);
        spawnDmg(window.innerWidth * 0.5, window.innerHeight * 0.5, 0, false);
        showFeedback("❌ Wrong answer! Streak reset.", "wrong", 800);
        setTimeout(() => { setLastClicked(null); setClickResult(null); }, 820);
        return prev;
      }
    });
  }, [clickResult, targetIdx, towerLevel, spawnDmg, spawnEffect, triggerShake, showFeedback, doSlots, checkWaveDone]);

  /* ── special abilities ───────────────────────────────────────────────── */
  const handleAbility = useCallback((ability) => {
    setAbilityCds(p => ({ ...p, [ability.id]: ability.cooldownMs }));
    soundManager.playAbility(ability.id);
    if (ability.id === "freeze") {
      setEnemies(p => p.map(e => ({ ...e, frozen: true })));
      setTimeout(() => setEnemies(p => p.map(e => ({ ...e, frozen: false }))), 3000);
      showFeedback("❄️ Enemies frozen for 3s!", "ability");
    }
    if (ability.id === "storm") {
      setEnemies(prev => {
        const killed = [], next = [];
        prev.forEach(e => {
          if (e.hp - 1 <= 0) { killed.push(e); scoreRef.current += e.type.points; setScore(s => s + e.type.points); }
          else next.push({ ...e, hp: e.hp - 1 });
        });
        if (killed.length) setDyingEnemies(d => [...d, ...killed]);
        return next;
      });
      showFeedback("🏹 Arrow Storm — 1 dmg to all!", "ability");
    }
    if (ability.id === "shield") {
      shieldRef.current = true;
      setShieldActive(true);
      setTimeout(() => { shieldRef.current = false; setShieldActive(false); }, 10000);
      showFeedback("🛡️ Shield Wall active for 10s!", "ability");
    }
  }, [showFeedback]);

  /* ── next wave ────────────────────────────────────────────────────────── */
  const handleNextWave = useCallback(() => {
    const cfg = getWaveConfig(waveRef.current);
    if (cfg.hasBonusRound) { scoreRef.current += 500; setScore(s => s + 500); }
    const nw = waveRef.current + 1;
    waveRef.current = nw;
    setWave(nw);
    setEnemies([]);
    setDyingEnemies([]);
    setSlotWords([]);
    setTargetIdx(0);
    spawnCount.current = 0;
    phaseRef.current = "announce";
    setPhase("announce");
  }, []);

  /* ── sync slots when enemies change ──────────────────────────────────── */
  useEffect(() => {
    if (enemies.length === 0) return;
    const idx = Math.min(targetIdx, enemies.length - 1);
    doSlots(enemies, idx);
  // eslint-disable-next-line
  }, [enemies.length]);

  /* ── cleanup ─────────────────────────────────────────────────────────── */
  useEffect(() => () => {
    clearInterval(spawnTimer.current);
    clearInterval(moveTimer.current);
  }, []);

  const cfg        = getWaveConfig(wave);
  const isBossWave = cfg.isBossWave ?? false;
  const category   = cfg.category ?? "definition";
  const tgtEnemy   = enemies.length > 0 ? enemies[Math.min(targetIdx, enemies.length - 1)] : null;
  const targetId   = tgtEnemy?.id ?? null;

  return (
    <div style={{
      width: "100vw", minHeight: "100vh",
      display: "flex", flexDirection: "column",
      position: "relative", overflow: "hidden", background: "#050d14",
      animation: shake === "hard" ? "shakeHard 0.5s ease" : shake === "soft" ? "shakeSoft 0.3s ease" : "none",
    }}>
      <style>{`
        @keyframes shakeHard  { 0%,100%{transform:translate(0);} 15%{transform:translate(-8px,4px);} 30%{transform:translate(8px,-4px);} 50%{transform:translate(-5px,2px);} 70%{transform:translate(5px,-2px);} }
        @keyframes shakeSoft  { 0%,100%{transform:translate(0);} 30%{transform:translate(-4px,2px);} 70%{transform:translate(4px,-2px);} }
        @keyframes dmgFloat   { 0%{opacity:1;transform:translateX(-50%) translateY(0);} 40%{opacity:1;transform:translateX(-50%) translateY(-28px) scale(1.2);} 100%{opacity:0;transform:translateX(-50%) translateY(-62px) scale(0.8);} }
        @keyframes feedbackPop{ from{opacity:0;transform:translateX(-50%) scale(0.85);} to{opacity:1;transform:translateX(-50%) scale(1);} }
      `}</style>

      {/* Floating damage numbers */}
      {dmgNums.map(d => (
        <DamageNumber key={d.id} {...d} onDone={() => setDmgNums(p => p.filter(x => x.id !== d.id))} />
      ))}

      {/* Hit effects layer */}
      <EffectsLayer />

      {/* Background */}
      <BattlefieldBackground mapId={mapId} wave={wave} />

      {/* HUD */}
      <HUD
        wave={wave}
        lives={lives}
        score={score}
        streak={streak}
        towerLevel={towerLevel}
        abilityState={{ cooldowns: abilityCds }}
        onAbility={handleAbility}
        shieldActive={shieldActive}
        isBossWave={isBossWave}
        category={category}
      />

      {/* Feedback toast */}
      {feedback && (
        <div style={{
          position: "fixed", top: 80, left: "50%",
          zIndex: 90, padding: "11px 26px", borderRadius: 10,
          fontFamily: FONT, fontSize: "0.92rem", fontWeight: 700,
          color: "#fff", letterSpacing: "0.05em", pointerEvents: "none",
          whiteSpace: "nowrap", backdropFilter: "blur(4px)",
          boxShadow: "0 6px 24px rgba(0,0,0,0.5)",
          animation: "feedbackPop 0.2s ease",
          background: feedback.type === "correct" ? "rgba(16,185,129,0.93)"
            : feedback.type === "wrong"  ? "rgba(239,68,68,0.92)"
            : feedback.type === "damage" ? "rgba(220,38,38,0.92)"
            : feedback.type === "shield" ? "rgba(124,58,237,0.93)"
            : "rgba(59,130,246,0.92)",
        }}>
          {feedback.text}
        </div>
      )}

      {/* Projectile animation */}
      {shotAnim && <GameProjectile tier={towerLevel} />}

      {/* Game field */}
      <div style={{ flex: 1, position: "relative", minHeight: 310, overflow: "visible" }}>
        <Castle lives={lives} maxLives={GAME_CONSTANTS.LIVES_START} shieldActive={shieldActive} />

        <EnemyLane
          enemies={enemies}
          dyingEnemies={dyingEnemies}
          onDeathDone={(id) => setDyingEnemies(p => p.filter(e => e.id !== id))}
          targetId={targetId}
        />

        {enemies.length === 0 && dyingEnemies.length === 0 && phase === "spawning" && (
          <div style={{
            position: "absolute", top: "40%", left: "50%",
            transform: "translate(-50%,-50%)",
            fontFamily: FONT, color: "rgba(255,255,255,0.1)",
            fontSize: "0.9rem", letterSpacing: "0.2em",
            textTransform: "uppercase", pointerEvents: "none",
          }}>
            Awaiting enemies…
          </div>
        )}

        {/* ── Answer tower panel ─────────────────────────────────────────── */}
        <div style={{
          position: "absolute", bottom: 0, left: 0, right: 0,
          background: "linear-gradient(0deg,rgba(3,7,18,0.99) 0%,rgba(5,10,22,0.95) 60%,transparent 100%)",
          padding: "6px 0 10px",
          display: "flex", flexDirection: "column", alignItems: "center", gap: 3,
          zIndex: 10,
        }}>
          {/* Status strip */}
          <div style={{
            fontFamily: FONT, fontSize: "0.63rem",
            color: "rgba(200,185,160,0.65)", letterSpacing: "0.13em",
            textTransform: "uppercase", display: "flex", alignItems: "center",
            gap: 8, marginBottom: 2, flexWrap: "wrap",
            justifyContent: "center", padding: "0 12px", textAlign: "center",
          }}>
            {tgtEnemy ? (
              <>
                <span style={{ color: "#ef4444" }}>▼ Target:</span>
                <span style={{ color: "#ffd700", fontStyle: "italic" }}>"{tgtEnemy.prompt}"</span>
                <span>→ click the tower with the matching word</span>
              </>
            ) : (
              <span style={{ color: "#6b7280" }}>Waiting for enemies to approach…</span>
            )}
          </div>

          {/* Tower buttons */}
          <div style={{
            display: "flex", gap: 10, justifyContent: "center",
            alignItems: "flex-end", flexWrap: "wrap", padding: "0 14px",
          }}>
            {slotWords.length > 0 ? slotWords.map((w, i) => (
              <AnswerTower
                key={i}
                idx={i}
                word={w}
                isCorrect={tgtEnemy != null && w === tgtEnemy.answer}
                onSelect={handleTowerClick}
                disabled={phase !== "spawning" || enemies.length === 0 || !!clickResult}
                lastClicked={lastClicked}
                tierColor={towerLevel.color}
              />
            )) : Array.from({ length: 4 }, (_, i) => (
              <div key={i} style={{ opacity: 0.3 }}>
                <AnswerTower
                  idx={i} word="—" isCorrect={false}
                  onSelect={() => {}} disabled={true}
                  lastClicked={null} tierColor="#6b7280"
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Control bar */}
      <div style={{
        display: "flex", gap: 12, justifyContent: "center", alignItems: "center",
        padding: "5px 20px",
        borderTop: "1px solid rgba(255,255,255,0.05)",
        background: "rgba(0,0,0,0.6)", backdropFilter: "blur(4px)", zIndex: 20,
      }}>
        <button
          onClick={() => {
            const np = phase === "paused" ? "spawning" : "paused";
            phaseRef.current = np;
            setPhase(np);
          }}
          style={BTN}
        >
          {phase === "paused" ? "▶ Resume" : "⏸ Pause"}
        </button>
        <div style={{ color: "#4b5563", fontSize: "0.68rem", fontFamily: FONT, letterSpacing: "0.1em" }}>
          {String(mapId).toUpperCase()} · Wave {wave}
        </div>
        <button onClick={onExit} style={{ ...BTN, color: "#f87171" }}>✕ Exit</button>
      </div>

      {/* Wave announcer */}
      {phase === "announce" && <WaveAnnouncer wave={wave} onDone={handleAnnounceDone} />}

      {/* Wave clear overlay */}
      {phase === "waveEnd" && (
        <div style={{
          position: "fixed", inset: 0,
          background: "rgba(0,0,0,0.82)",
          display: "flex", alignItems: "center", justifyContent: "center",
          zIndex: 80, backdropFilter: "blur(7px)",
        }}>
          <div style={{
            background: "linear-gradient(135deg,#0d1b2a,#1a2744)",
            border: "1px solid rgba(255,215,0,0.22)",
            borderRadius: 18, padding: "34px 50px",
            textAlign: "center", display: "flex", flexDirection: "column",
            gap: 14, alignItems: "center",
            boxShadow: "0 32px 80px rgba(0,0,0,0.85)",
            animation: "feedbackPop 0.4s ease",
          }}>
            <div style={{ fontSize: "3rem" }}>🎉</div>
            <h2 style={{
              margin: 0, fontFamily: FONT, fontSize: "1.8rem",
              background: "linear-gradient(135deg,#ffd700,#ff8c00)",
              WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text",
            }}>
              Wave {wave} Cleared!
            </h2>
            {cfg.hasBonusRound && (
              <div style={{
                fontFamily: FONT, fontSize: "0.77rem", color: "#fbbf24",
                background: "rgba(251,191,36,0.1)", border: "1px solid rgba(251,191,36,0.3)",
                padding: "5px 14px", borderRadius: 6, letterSpacing: "0.1em",
              }}>🎁 Bonus Round! +500 pts</div>
            )}
            <p style={{ color: "#9ca3af", fontFamily: FONT, fontSize: "0.88rem", margin: 0 }}>
              Score: <strong style={{ color: "#ffd700" }}>{score.toLocaleString()}</strong>
              &nbsp;·&nbsp;Streak: <strong style={{ color: "#fbbf24" }}>{streak}×</strong>
            </p>
            <button onClick={handleNextWave} style={{
              background: "linear-gradient(135deg,#b45309,#92400e)", border: "none",
              borderRadius: 8, color: "#fef3c7", fontFamily: FONT,
              fontSize: "0.98rem", fontWeight: 700, padding: "12px 30px",
              cursor: "pointer", letterSpacing: "0.1em", textTransform: "uppercase",
              boxShadow: "0 4px 20px rgba(180,83,9,0.45)",
            }}>
              ⚔️ Next: Wave {wave + 1} →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

const BTN = {
  background: "rgba(255,255,255,0.07)",
  border: "1px solid rgba(255,255,255,0.1)",
  borderRadius: 6, color: "#c9b99a",
  fontFamily: FONT, fontSize: "0.78rem",
  padding: "5px 15px", cursor: "pointer", letterSpacing: "0.08em",
};