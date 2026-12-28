import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {Menu, Pause} from 'lucide-react';
import {ArenaCanvas, ArenaHandle} from './components/ArenaCanvas';
import {EndModal} from './components/EndModal';
import {MenuDrawer} from './components/MenuDrawer';
import {PauseModal} from './components/PauseModal';
import {TitleOverlay} from './components/TitleOverlay';
import {TypingDeck} from './components/TypingDeck';
import {sound} from './game/audio';
import {
  generateStreamChunk,
  LEARN_LESSONS,
  MODE_INFO,
  TOTAL_DICTIONARY_WORDS,
} from './game/drills';
import {BOSS_ARCHETYPES, getStage, pickCampaignEnemy, SOLDIER_ARCHETYPES} from './game/enemies';
import {pickMoveForCombo} from './game/moves';
import {
  prefetchLiveSentences,
  SentenceSource,
  subscribeSentenceStatus,
} from './game/sentenceEngine';
import {loadProfile, saveProfile} from './game/storage';
import {
  EnemyArchetype,
  GameMode,
  GameScreen,
  PlayerProfile,
  SessionSummary,
  StageId,
  SwordMove,
  TrainSubMode,
} from './game/types';

const PLAYER_MAX_HP = 100;
const CAMPAIGN_TOTAL_WAVES = 9;

export default function App() {
  const arenaRef = useRef<ArenaHandle | null>(null);

  const [profile, setProfile] = useState<PlayerProfile>(() => loadProfile());
  const [screen, setScreen] = useState<GameScreen>('TITLE');
  const [menuOpen, setMenuOpen] = useState(false);

  const [mode, setMode] = useState<GameMode>(profile.prefs.lastMode);
  const [wave, setWave] = useState(1);
  const [chunkStep, setChunkStep] = useState(0);
  const [wordStep, setWordStep] = useState(0);
  const [playerHp, setPlayerHp] = useState(PLAYER_MAX_HP);
  const [enemyHp, setEnemyHp] = useState(100);
  const [enemyMaxHp, setEnemyMaxHp] = useState(100);
  const [activeEnemy, setActiveEnemy] = useState<EnemyArchetype>(SOLDIER_ARCHETYPES[0]);

  const [streamText, setStreamText] = useState('');
  const [typedIndex, setTypedIndex] = useState(0);
  const [mistakePulse, setMistakePulse] = useState(0);
  const [sentenceSource, setSentenceSource] = useState<SentenceSource>('local');

  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [score, setScore] = useState(0);
  const [correctChars, setCorrectChars] = useState(0);
  const [errorChars, setErrorChars] = useState(0);
  const [damageDealt, setDamageDealt] = useState(0);
  const [enemiesDefeated, setEnemiesDefeated] = useState(0);
  const [movesUsed, setMovesUsed] = useState(0);
  const [newMovesUnlocked, setNewMovesUnlocked] = useState(0);
  const [startedAt, setStartedAt] = useState<number>(() => Date.now());
  const [summary, setSummary] = useState<SessionSummary | null>(null);

  const [lastMoveName, setLastMoveName] = useState('');
  const [lastMoveStyle, setLastMoveStyle] = useState('');
  const [lastMoveKey, setLastMoveKey] = useState(0);

  // Sync audio preference
  useEffect(() => {
    sound.setEnabled(profile.prefs.soundEnabled);
  }, [profile.prefs.soundEnabled]);

  // Prefetch live internet sentences immediately at boot
  useEffect(() => {
    const unsub = subscribeSentenceStatus((src) => setSentenceSource(src));
    void prefetchLiveSentences(6);
    return unsub;
  }, []);

  const updateProfile = useCallback((updater: (prev: PlayerProfile) => PlayerProfile) => {
    setProfile((prev) => {
      const next = updater(prev);
      saveProfile(next);
      return next;
    });
  }, []);

  const currentStage = useMemo(() => getStage(profile.prefs.stageId), [profile.prefs.stageId]);
  const modeLabel = useMemo(
    () => MODE_INFO.find((m) => m.id === mode)?.label ?? 'Campaign',
    [mode]
  );

  const liveWpm = useMemo(() => {
    const minutes = Math.max(0.08, (Date.now() - startedAt) / 60000);
    return Math.round((correctChars / 5) / minutes);
  }, [correctChars, startedAt]);

  const spawnWaveEnemy = useCallback((nextMode: GameMode, nextWave: number) => {
    let archetype: EnemyArchetype;
    let hpMult = 1;
    if (nextMode === 'boss_rush') {
      archetype = BOSS_ARCHETYPES[(nextWave - 1) % BOSS_ARCHETYPES.length];
      hpMult = 1 + Math.floor((nextWave - 1) / BOSS_ARCHETYPES.length) * 0.25;
    } else if (nextMode === 'learn') {
      archetype = SOLDIER_ARCHETYPES[(nextWave - 1) % SOLDIER_ARCHETYPES.length];
      hpMult = 0.85;
    } else if (nextMode === 'zen') {
      archetype = SOLDIER_ARCHETYPES[(nextWave - 1) % SOLDIER_ARCHETYPES.length];
      hpMult = 1.1;
    } else if (nextMode === 'train') {
      archetype = SOLDIER_ARCHETYPES[(nextWave - 1) % SOLDIER_ARCHETYPES.length];
      hpMult = 0.9;
    } else {
      archetype = pickCampaignEnemy(nextWave);
      hpMult = 1 + Math.max(0, nextWave - 1) * 0.08;
    }

    setActiveEnemy(archetype);
    const maxHp = Math.round(archetype.maxHp * hpMult);
    setEnemyHp(maxHp);
    setEnemyMaxHp(maxHp);
    arenaRef.current?.spawnEnemy(archetype, hpMult);
  }, []);

  // Spawn an iconic Oni Warlord boss behind the title screen + seed preview lines
  useEffect(() => {
    const initial = generateStreamChunk('campaign', {
      step: 0,
      lessonId: profile.prefs.learnLessonId,
      trainSubMode: profile.prefs.trainSubMode,
      weakKeys: profile.stats.weakKeys,
    });
    setStreamText(initial);
    const timer = window.setTimeout(() => {
      arenaRef.current?.spawnEnemy(BOSS_ARCHETYPES[0], 1);
    }, 100);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const startSession = useCallback(
    (targetMode: GameMode = mode) => {
      setMode(targetMode);
      updateProfile((p) => ({
        ...p,
        prefs: {...p.prefs, lastMode: targetMode},
      }));
      setScreen('PLAYING');
      setMenuOpen(false);
      setSummary(null);
      setWave(1);
      setChunkStep(1);
      setWordStep(0);
      setPlayerHp(PLAYER_MAX_HP);
      setCombo(0);
      setMaxCombo(0);
      setScore(0);
      setCorrectChars(0);
      setErrorChars(0);
      setDamageDealt(0);
      setEnemiesDefeated(0);
      setMovesUsed(0);
      setNewMovesUnlocked(0);
      setLastMoveName('');
      setLastMoveStyle('');
      setTypedIndex(0);
      setStartedAt(Date.now());

      const firstChunk = generateStreamChunk(targetMode, {
        step: 0,
        lessonId: profile.prefs.learnLessonId,
        trainSubMode: profile.prefs.trainSubMode,
        weakKeys: profile.stats.weakKeys,
      });
      const secondChunk = generateStreamChunk(targetMode, {
        step: 1,
        lessonId: profile.prefs.learnLessonId,
        trainSubMode: profile.prefs.trainSubMode,
        weakKeys: profile.stats.weakKeys,
      });
      setStreamText(`${firstChunk} ${secondChunk}`);

      arenaRef.current?.resetArena();
      spawnWaveEnemy(targetMode, 1);
    },
    [
      mode,
      profile.prefs.learnLessonId,
      profile.prefs.trainSubMode,
      profile.stats.weakKeys,
      spawnWaveEnemy,
      updateProfile,
    ]
  );

  const finalizeSession = useCallback(
    (victory: boolean, overrideWave?: number, overrideDefeated?: number) => {
      const durationSec = Math.max(1, Math.round((Date.now() - startedAt) / 1000));
      const total = Math.max(1, correctChars + errorChars);
      const accuracy = Math.round((correctChars / total) * 100);
      const wpm = Math.round((correctChars / 5) / Math.max(0.1, durationSec / 60));
      const finalDefeated = overrideDefeated ?? enemiesDefeated;
      const finalWave = overrideWave ?? wave;

      setSummary({
        victory,
        mode,
        score,
        wpm,
        accuracy,
        maxCombo,
        enemiesDefeated: finalDefeated,
        damageDealt,
        movesUsed,
        newMovesUnlocked,
        durationSec,
        waveReached: finalWave,
      });
      setScreen('SUMMARY');

      updateProfile((p) => ({
        ...p,
        stats: {
          ...p.stats,
          bestWpm: Math.max(p.stats.bestWpm, wpm),
          bestAccuracy: Math.max(p.stats.bestAccuracy, accuracy),
          highScore: Math.max(p.stats.highScore, score),
          maxCombo: Math.max(p.stats.maxCombo, maxCombo),
          totalCharsTyped: p.stats.totalCharsTyped + correctChars,
        },
      }));
    },
    [
      correctChars,
      damageDealt,
      enemiesDefeated,
      errorChars,
      maxCombo,
      mode,
      movesUsed,
      newMovesUnlocked,
      score,
      startedAt,
      updateProfile,
      wave,
    ]
  );

  const handleEnemyDefeated = useCallback(
    (archetype: EnemyArchetype) => {
      sound.playEnemyDefeat(archetype.kind === 'boss');
      const nextDefeated = enemiesDefeated + 1;
      setEnemiesDefeated(nextDefeated);
      setScore((s) => s + (archetype.kind === 'boss' ? 500 : 120));

      updateProfile((p) => ({
        ...p,
        stats: {
          ...p.stats,
          totalDefeated: p.stats.totalDefeated + 1,
          bossesDefeated: p.stats.bossesDefeated + (archetype.kind === 'boss' ? 1 : 0),
        },
      }));

      if (mode === 'campaign' && wave >= CAMPAIGN_TOTAL_WAVES) {
        window.setTimeout(() => finalizeSession(true, wave, nextDefeated), 480);
        return;
      }
      if (mode === 'boss_rush' && wave >= BOSS_ARCHETYPES.length) {
        window.setTimeout(() => finalizeSession(true, wave, nextDefeated), 480);
        return;
      }

      const nextWave = wave + 1;
      setWave(nextWave);
      if (archetype.kind === 'boss' && mode !== 'zen') {
        setPlayerHp((hp) => Math.min(PLAYER_MAX_HP, hp + 22));
      }
      window.setTimeout(() => {
        spawnWaveEnemy(mode, nextWave);
      }, 360);
    },
    [enemiesDefeated, finalizeSession, mode, spawnWaveEnemy, updateProfile, wave]
  );

  const handlePlayerDamaged = useCallback(
    (dmg: number) => {
      if (mode === 'zen' || screen !== 'PLAYING' || menuOpen) return;
      sound.playPlayerHurt();
      setCombo(0);
      setPlayerHp((prev) => {
        const next = Math.max(0, prev - dmg);
        if (next <= 0) {
          window.setTimeout(() => finalizeSession(false), 320);
        }
        return next;
      });
    },
    [finalizeSession, menuOpen, mode, screen]
  );

  const executeMove = useCallback(
    (move: SwordMove, isFinisher: boolean, dmgOverride?: number) => {
      const dmg = dmgOverride ?? Math.round(move.damage * (1 + Math.min(combo, 30) * 0.03));
      sound.playMove(move.sfx);
      setLastMoveName(move.name);
      setLastMoveStyle(`${move.style} · ${move.damage} DMG`);
      setLastMoveKey((k) => k + 1);
      setMovesUsed((c) => c + 1);
      setDamageDealt((d) => d + dmg);
      setScore((s) => s + dmg * 2);

      if (!profile.stats.unlockedMoves.includes(move.id)) {
        setNewMovesUnlocked((n) => n + 1);
        updateProfile((p) => ({
          ...p,
          stats: {
            ...p.stats,
            unlockedMoves: p.stats.unlockedMoves.includes(move.id)
              ? p.stats.unlockedMoves
              : [...p.stats.unlockedMoves, move.id],
          },
        }));
      }

      arenaRef.current?.triggerStrike(move, dmg, isFinisher);
    },
    [combo, profile.stats.unlockedMoves, updateProfile]
  );

  const handleCharInput = useCallback(
    (rawChar: string) => {
      if (screen !== 'PLAYING' || menuOpen) return;
      const ch = rawChar.toLowerCase();
      if (ch.length !== 1) return;

      const expected = (streamText[typedIndex] ?? '').toLowerCase();
      if (!expected) return;

      if (ch === expected) {
        const nextIdx = typedIndex + 1;
        const nextCombo = combo + 1;
        setCombo(nextCombo);
        setMaxCombo((m) => Math.max(m, nextCombo));
        setCorrectChars((c) => c + 1);
        setTypedIndex(nextIdx);

        // Keep continuous Monkeytype stream topped up with fresh internet sentences / 3,400+ words!
        if (streamText.length - nextIdx < 80) {
          const nextStep = chunkStep + 1;
          setChunkStep(nextStep);
          const extra = generateStreamChunk(mode, {
            step: nextStep,
            lessonId: profile.prefs.learnLessonId,
            trainSubMode: profile.prefs.trainSubMode,
            weakKeys: profile.stats.weakKeys,
          });
          setStreamText((prev) => `${prev} ${extra}`);
        }

        // Finishing every word (pressing space or punctuation boundary) unleashes one of 108 Sword Moves!
        const isWordBreak = expected === ' ' || expected === '.' || expected === ',';
        if (isWordBreak) {
          const nextWordStep = wordStep + 1;
          setWordStep(nextWordStep);
          const isFinisher = nextWordStep % 4 === 0;
          const move = pickMoveForCombo(nextCombo, nextWordStep, isFinisher);
          executeMove(move, isFinisher);

          if (mode === 'learn' && nextWordStep >= 10) {
            const lesson = LEARN_LESSONS.find((l) => l.id === profile.prefs.learnLessonId);
            if (lesson && !profile.stats.completedLessons.includes(lesson.id)) {
              updateProfile((p) => ({
                ...p,
                stats: {
                  ...p.stats,
                  completedLessons: [...p.stats.completedLessons, lesson.id],
                },
              }));
            }
          }
        } else {
          // Every single keystroke fires a rapid crisp blade slash + sparks
          sound.playKeyStrike(nextCombo);
          arenaRef.current?.triggerQuickSlash('#fde68a');
          setScore((s) => s + 10);
        }
      } else {
        sound.playError();
        setCombo(0);
        setErrorChars((e) => e + 1);
        setMistakePulse((m) => m + 1);
        if (/^[a-z]$/.test(expected)) {
          updateProfile((p) => ({
            ...p,
            stats: {
              ...p.stats,
              weakKeys: {
                ...p.stats.weakKeys,
                [expected]: (p.stats.weakKeys[expected] ?? 0) + 1,
              },
            },
          }));
        }
      }
    },
    [
      chunkStep,
      combo,
      executeMove,
      menuOpen,
      mode,
      profile.prefs.learnLessonId,
      profile.prefs.trainSubMode,
      profile.stats.completedLessons,
      profile.stats.weakKeys,
      screen,
      streamText,
      typedIndex,
      updateProfile,
      wordStep,
    ]
  );

  // Global physical keyboard listener
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'Escape') {
        if (menuOpen) setMenuOpen(false);
        else if (screen === 'PLAYING') setScreen('PAUSED');
        else if (screen === 'PAUSED') setScreen('PLAYING');
        return;
      }
      if (screen !== 'PLAYING' || menuOpen) return;
      if (e.key.length === 1) {
        e.preventDefault();
        handleCharInput(e.key);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleCharInput, menuOpen, screen]);

  const handleSelectStage = (stageId: StageId) => {
    updateProfile((p) => ({...p, prefs: {...p.prefs, stageId}}));
  };

  const handleChangeFontSize = (cm: number) => {
    const clamped = Math.max(0.6, Math.min(1.4, Math.round(cm * 10) / 10));
    updateProfile((p) => ({...p, prefs: {...p.prefs, fontSizeCm: clamped}}));
  };

  const handleToggleSound = () => {
    updateProfile((p) => ({...p, prefs: {...p.prefs, soundEnabled: !p.prefs.soundEnabled}}));
  };

  const handleToggleTouchKeypad = () => {
    updateProfile((p) => ({...p, prefs: {...p.prefs, touchKeypad: !p.prefs.touchKeypad}}));
  };

  const handlePreviewMove = (move: SwordMove) => {
    if (screen === 'TITLE' || screen === 'PAUSED') {
      setScreen('PLAYING');
    }
    executeMove(move, move.style === 'Sovereign Finishers', 18);
  };

  const isPaused = screen === 'PAUSED' || menuOpen;

  return (
    <main className="relative w-full h-[100dvh] flex flex-col overflow-hidden bg-[#0a0d12]">
      {/* Strictly ONLY 2 buttons at the top corners for a clean mobile interface */}
      <button
        type="button"
        onClick={() => setMenuOpen(true)}
        aria-label="Open menu"
        className="fixed top-2 left-2 z-30 pt-safe pl-safe min-w-[44px] min-h-[44px] w-11 h-11 flex items-center justify-center rounded-lg bg-[#0a0d12]/65 border border-[#b8925a]/35 text-[#f5f2eb] hover:bg-[#0a0d12]/85 backdrop-blur-sm transition-colors"
      >
        <Menu className="w-5 h-5" />
      </button>

      <button
        type="button"
        onClick={() => {
          if (screen === 'PLAYING') setScreen('PAUSED');
          else if (screen === 'PAUSED') setScreen('PLAYING');
          else startSession(mode);
        }}
        aria-label={screen === 'PAUSED' ? 'Resume game' : 'Pause game'}
        className="fixed top-2 right-2 z-30 pt-safe pr-safe min-w-[44px] min-h-[44px] w-11 h-11 flex items-center justify-center rounded-lg bg-[#0a0d12]/65 border border-[#b8925a]/35 text-[#f5f2eb] hover:bg-[#0a0d12]/85 backdrop-blur-sm transition-colors"
      >
        <Pause className="w-5 h-5" />
      </button>

      {/* Upper 2/3: Swordsman vs Soldiers & Boss Monsters PC-Game Combat Arena */}
      <section className="flex-[2] min-h-0 w-full">
        <ArenaCanvas
          ref={arenaRef}
          stage={currentStage}
          paused={isPaused}
          zenMode={mode === 'zen'}
          playerHp={playerHp}
          playerMaxHp={PLAYER_MAX_HP}
          enemyHp={enemyHp}
          enemyMaxHp={enemyMaxHp}
          enemyName={activeEnemy.name}
          enemySubtitle={activeEnemy.subtitle}
          enemyIsBoss={activeEnemy.kind === 'boss'}
          wave={wave}
          modeLabel={modeLabel}
          combo={combo}
          wpm={liveWpm}
          lastMoveName={lastMoveName}
          lastMoveStyle={lastMoveStyle}
          lastMoveKey={lastMoveKey}
          showHud={screen === 'PLAYING' || screen === 'PAUSED'}
          onPlayerDamaged={handlePlayerDamaged}
          onEnemyDefeated={handleEnemyDefeated}
          onEnemyHpChange={(hp, maxHp) => {
            setEnemyHp(hp);
            setEnemyMaxHp(maxHp);
          }}
        />
      </section>

      {/* Lower 1/3: Monkeytype-Style Full-Line Scrolling Typing Deck (1cm Default Height) */}
      <section className="flex-[1] min-h-0 w-full">
        <TypingDeck
          text={streamText}
          typedIndex={typedIndex}
          fontSizeCm={profile.prefs.fontSizeCm}
          mode={mode}
          mistakePulse={mistakePulse}
          touchKeypad={profile.prefs.touchKeypad}
          disabled={screen !== 'PLAYING' || menuOpen}
          sentenceSource={sentenceSource}
          wordCount={TOTAL_DICTIONARY_WORDS}
          onCharInput={handleCharInput}
        />
      </section>

      {screen === 'TITLE' && !menuOpen && (
        <TitleOverlay
          selectedMode={mode}
          onSelectMode={(m) => setMode(m)}
          onStart={() => startSession(mode)}
        />
      )}

      <PauseModal
        open={screen === 'PAUSED' && !menuOpen}
        fontSizeCm={profile.prefs.fontSizeCm}
        soundEnabled={profile.prefs.soundEnabled}
        onResume={() => setScreen('PLAYING')}
        onRestart={() => startSession(mode)}
        onToggleSound={handleToggleSound}
        onChangeFontSize={handleChangeFontSize}
        onOpenMenu={() => setMenuOpen(true)}
      />

      {screen === 'SUMMARY' && !menuOpen && (
        <EndModal
          summary={summary}
          onPlayAgain={() => startSession(mode)}
          onOpenMenu={() => setMenuOpen(true)}
        />
      )}

      <MenuDrawer
        open={menuOpen}
        mode={mode}
        profile={profile}
        onClose={() => setMenuOpen(false)}
        onSelectMode={(m) => startSession(m)}
        onSelectLesson={(lessonId) =>
          updateProfile((p) => ({...p, prefs: {...p.prefs, learnLessonId: lessonId}}))
        }
        onSelectTrainSubMode={(sub: TrainSubMode) =>
          updateProfile((p) => ({...p, prefs: {...p.prefs, trainSubMode: sub}}))
        }
        onChangeFontSize={handleChangeFontSize}
        onToggleSound={handleToggleSound}
        onToggleTouchKeypad={handleToggleTouchKeypad}
        onSelectStage={handleSelectStage}
        onPreviewMove={handlePreviewMove}
      />
    </main>
  );
}
