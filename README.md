# ⚔️ Word Tower Defense
**An Educational Tower Defense Game for Grades 4–10**

A fully interactive React game where students defend a castle by answering vocabulary, grammar, and comprehension questions in **English and Filipino**.

---

## 📁 File Structure

```
word-tower-defense/
├── App.jsx              ← Root: screen router (Menu / Game / Teacher / Gameover)
├── GameScreen.jsx       ← Main game loop, enemy spawning, wave control
├── HUD.jsx              ← Score, lives, streak, wave, tower level display
├── EnemyLane.jsx        ← Animated enemy march field (click to trigger questions)
├── Tower.jsx            ← Upgradeable tower with firing animation
├── Castle.jsx           ← Castle health display with crack damage art
├── QuestionModal.jsx    ← Timed word-puzzle popup (4-choice MCQ)
├── WaveAnnouncer.jsx    ← Dramatic between-wave countdown overlay
├── TeacherMenu.jsx      ← Password-protected CRUD interface for questions
├── Scoreboard.jsx       ← Game-over screen with grade, rings, high scores
└── gameData.js          ← Question bank, enemy types, wave config, constants
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- npm or yarn

### Setup (Vite + React)
```bash
# 1. Create a new Vite project
npm create vite@latest my-word-game -- --template react
cd my-word-game

# 2. Replace src/ contents with these files
cp word-tower-defense/* src/

# 3. Update src/main.jsx:
#    import App from './App'
#    ReactDOM.createRoot(...).render(<App />)

# 4. Install & run
npm install
npm run dev
```

### Setup (Create React App)
```bash
npx create-react-app my-word-game
cd my-word-game
cp word-tower-defense/* src/
# Update src/index.js to import App from './App'
npm start
```

---

## 🎮 How to Play

1. **Main Menu** → Click "Start Game"
2. **Wave Announcer** counts down — prepare your strategy
3. **Enemies march** from right to left toward your castle
4. **Click any enemy** to trigger a word puzzle
5. **Answer correctly** → Tower fires, enemy defeated, score increases
6. **Answer wrong** → Lose 1 castle life, streak resets
7. **Clear all enemies** → Proceed to next (harder) wave
8. **Game over** when castle lives reach 0

---

## 🔥 Scoring System

| Action                  | Points               |
|-------------------------|----------------------|
| Correct answer          | 100 pts              |
| Speed bonus (< 5 sec)   | +50 pts              |
| Combo multiplier        | +50% per streak level|
| Streak 3+               | 🔥 Hot               |
| Streak 6+               | ⚡ Blazing            |
| Streak 10+              | 🌟 Legendary          |

---

## 🗼 Tower Upgrades

| Streak | Tower           | Description               |
|--------|-----------------|---------------------------|
| 0      | 🗼 Wooden Tower  | Basic arrow attack        |
| 3      | 🏯 Stone Tower   | Stronger projectiles      |
| 6      | ⚡ Lightning Tower | Chain attacks             |
| 10     | 🔥 Fire Tower   | Area damage blasts        |

---

## 🏫 Teacher Menu

**Password:** `teacher123` *(change in `TeacherMenu.jsx` line 8)*

Teachers can:
- ➕ **Add** new questions with 4 choices and a correct answer
- ✏️ **Edit** any existing question
- 🗑️ **Delete** questions from the bank
- 🔍 **Filter** by type, difficulty, or language
- Set **difficulty** (Easy / Medium / Hard)
- Set **language** (English / Filipino)

---

## 📚 Question Types

- **Definition** – Match word to its meaning
- **Synonym** – Find a word with similar meaning
- **Antonym** – Find a word with opposite meaning
- **Grammar** – Choose the grammatically correct sentence
- **Idiom** – Interpret common expressions

---

## 🌊 Wave System

| Wave | Enemies | Speed    | Difficulty | Notes         |
|------|---------|----------|------------|---------------|
| 1–2  | 4–6     | 1.0×     | Easy       | Intro waves   |
| 3–5  | 6–9     | 1.2–1.6× | Medium     | Troll appears |
| 6+   | 9+      | 1.7×+    | Hard       | All enemies   |
| ×5   | Boss    | Max      | Hard       | Boss wave!    |

---

## ⚙️ Customization

Edit `gameData.js` to:
- Change `GAME_CONSTANTS` (lives, speed, scoring)
- Add more enemy types to `ENEMY_TYPES`
- Add new tower levels to `TOWER_LEVELS`
- Modify wave config in `getWaveConfig()`

---

## 🛠 Tech Stack

- **React 18** (hooks only, no external state library)
- **CSS-in-JS** (inline styles, no external CSS files needed)
- **Google Fonts** (Cinzel + Crimson Text) via CDN
- **LocalStorage** for high score persistence

---

*Built for classroom use. Designed to make vocabulary and grammar practice genuinely fun.*
