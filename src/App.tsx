import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {Menu, Pause} from 'lucide-react';
import {ArenaCanvas, ArenaHandle} from './components/ArenaCanvas';
import {EndModal} from './components/EndModal';
import {MenuDrawer} from './components/MenuDrawer';
import {PauseModal} from './components/PauseModal';
import {TitleOverlay} from './components/TitleOverlay';
import {TypingDeck} from './components/TypingDeck';
import {getAchievement} from './game/achievements';
import {sound} from './game/audio';
import {
  generateStreamChunk,
  LEARN_LESSONS,
  MODE_INFO,
  TOTAL_DICTIONARY_WORDS,
} from './game/drills';
import {BOSS_ARCHETYPES, getStage, pickCampaignEnemy, SOLDIER_ARCHETYPES} from './game/enemies';
import {pickMoveForCombo, SWORD_MOVES} from './game/moves';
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
  const sessionIdRef = useRef(0);
  const toastTimerRef = useRef<number | null>(null);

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
  const [wordHadMistake, setWordHadMistake] = useState(false);
  const [flawlessStreak, setFlawlessStreak] = useState(0);
  const [flawlessWords, setFlawlessWords] = useState(0);
  const [sentenceSource, setSentenceSource] = useState<SentenceSource>('local');

  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [score, setScore] = useState(0);
  const [correctChars, setCorrectChars] = useState(0);
  const [errorChars, setErrorChars] = useState(0);
  const [damageDealt, setDamageDealt] = useState(0);
  const [damageTaken, setDamageTaken] = useState(0);
  const [waveDamageTaken, setWaveDamageTaken] = useState(0);
  const [sessionParries, setSessionParries] = useState(0);
  const [enemiesDefeated, setEnemiesDefeated] = useState(0);
  const [movesUsed, setMovesUsed] = useState(0);
  const [newMovesUnlocked, setNewMovesUnlocked] = useState(0);
  const [startedAt, setStartedAt] = useState<number>(() => Date.now());
  const [summary, setSummary] = useState<SessionSummary | null>(null);

  const [lastMoveName, setLastMoveName] = useState('');
  const [lastMoveStyle, setLastMoveStyle] = useState('');
  const [lastMoveRare, setLastMoveRare] = useState(false);
  const [lastMoveKey, setLastMoveKey] = useState(0);
  const [achievementToast, setAchievementToast] = useState<{
    title: string;
    description: string;
    key: number;
  } | null>(null);

  useEffect(() => {
    sound.setEnabled(profile.prefs.soundEnabled);
  }, [profile.prefs.soundEnabled]);

  useEffect(() => {
    const unsub = subscribeSentenceStatus((src) => setSentenceSource(src));
    void prefetchLiveSentences(6);
    return unsub;
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const updateProfile = useCallback((updater: (prev: PlayerProfile) => PlayerProfile) => {
    setProfile((prev) => {
      const next = updater(prev);
      saveProfile(next);
      return next;
    });
  }, []);

  const unlockAchievement = useCallback(
    (id: string) => {
      const def = getAchievement(id);
      if (!def) return;
      setProfile((prev) => {
        if (prev.stats.unlockedAchievements.includes(id)) return prev;
        const next: PlayerProfile = {
          ...prev,
          stats: {
            ...prev.stats,
            unlockedAchievements: [...prev.stats.unlockedAchievements, id],
          },
        };
        saveProfile(next);
        setAchievementToast({
          title: def.title,
          description: def.description,
          key: Date.now() + Math.random(),
        });
        if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
        toastTimerRef.current = window.setTimeout(() => setAchievementToast(null), 2800);
        return next;
      });
    },
    []
  );

  const currentStage = useMemo(() => getStage(profile.prefs.stageId), [profile.prefs.stageId]);
  const modeLabel = useMemo(
    () => MODE_INFO.find((m) => m.id === mode)?.label ?? 'Campaign',
    [mode]
  );

  const liveWpm = useMemo(() => {
    const minutes = Math.max(0.08, (Date.now() - startedAt) / 60000);
    return Math.round((correctChars / 5) / minutes);
    // Recompute cleanly as chars, words, or waves advance
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [correctChars, wordStep, wave, startedAt]);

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
    setWaveDamageTaken(0);
    const maxHp = Math.round(archetype.maxHp * hpMult);
    setEnemyHp(maxHp);
    setEnemyMaxHp(maxHp);
    arenaRef.current?.spawnEnemy(archetype, hpMult);
  }, []);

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
      sessionIdRef.current += 1;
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
      setDamageTaken(0);
      setWaveDamageTaken(0);
      setSessionParries(0);
      setEnemiesDefeated(0);
      setMovesUsed(0);
      setNewMovesUnlocked(0);
      setWordHadMistake(false);
      setFlawlessStreak(0);
      setFlawlessWords(0);
      setLastMoveName('');
      setLastMoveStyle('');
      setLastMoveRare(false);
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
    (
      victory: boolean,
      overrideWave?: number,
      overrideDefeated?: number,
      overrideDamageTaken?: number
    ) => {
      const durationSec = Math.max(1, Math.round((Date.now() - startedAt) / 1000));
      const total = Math.max(1, correctChars + errorChars);
      const accuracy = Math.round((correctChars / total) * 100);
      const wpm = Math.round((correctChars / 5) / Math.max(0.1, durationSec / 60));
      const finalDefeated = overrideDefeated ?? enemiesDefeated;
      const finalWave = overrideWave ?? wave;
      const finalDmgTaken = overrideDamageTaken ?? damageTaken;

      if (victory && mode === 'campaign' && finalDmgTaken === 0) {
        unlockAchievement('campaign_ghost');
      }
      if (wpm >= 60 && finalDefeated >= 1) {
        unlockAchievement('speed_demon');
      }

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
        damageTaken: finalDmgTaken,
        parries: sessionParries,
        flawlessWords,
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
      damageTaken,
      enemiesDefeated,
      errorChars,
      flawlessWords,
      maxCombo,
      mode,
      movesUsed,
      newMovesUnlocked,
      score,
      sessionParries,
      startedAt,
      unlockAchievement,
      updateProfile,
      wave,
    ]
  );

  const handleEnemyDefeated = useCallback(
    (archetype: EnemyArchetype) => {
      const currentSession = sessionIdRef.current;
      sound.playEnemyDefeat(archetype.kind === 'boss');
      const nextDefeated = enemiesDefeated + 1;
      setEnemiesDefeated(nextDefeated);
      setScore((s) => s + (archetype.kind === 'boss' ? 600 : 140));

      // No-damage wave / Boss Monster achievements!
      const noDmgWave = mode !== 'zen' && waveDamageTaken === 0;
      if (noDmgWave) {
        unlockAchievement('untouchable_wave');
        setScore((s) => s + (archetype.kind === 'boss' ? 400 : 100));
        if (archetype.kind === 'boss') {
          unlockAchievement('boss_flawless');
        }
      }

      updateProfile((p) => ({
        ...p,
        stats: {
          ...p.stats,
          totalDefeated: p.stats.totalDefeated + 1,
          bossesDefeated: p.stats.bossesDefeated + (archetype.kind === 'boss' ? 1 : 0),
          flawlessBosses:
            p.stats.flawlessBosses + (archetype.kind === 'boss' && noDmgWave ? 1 : 0),
        },
      }));

      if (mode === 'campaign' && wave >= CAMPAIGN_TOTAL_WAVES) {
        window.setTimeout(() => {
          if (sessionIdRef.current === currentSession) {
            finalizeSession(true, wave, nextDefeated, damageTaken);
          }
        }, 520);
        return;
      }
      if (mode === 'boss_rush' && wave >= BOSS_ARCHETYPES.length) {
        window.setTimeout(() => {
          if (sessionIdRef.current === currentSession) {
            finalizeSession(true, wave, nextDefeated, damageTaken);
          }
        }, 520);
        return;
      }

      const nextWave = wave + 1;
      setWave(nextWave);
      if (archetype.kind === 'boss' && mode !== 'zen') {
        setPlayerHp((hp) => Math.min(PLAYER_MAX_HP, hp + 22));
      }
      window.setTimeout(() => {
        if (sessionIdRef.current === currentSession) {
          spawnWaveEnemy(mode, nextWave);
        }
      }, 420);
    },
    [
      damageTaken,
      enemiesDefeated,
      finalizeSession,
      mode,
      spawnWaveEnemy,
      unlockAchievement,
      updateProfile,
      wave,
      waveDamageTaken,
    ]
  );

  const handlePlayerDamaged = useCallback(
    (dmg: number) => {
      if (mode === 'zen' || screen !== 'PLAYING' || menuOpen) return;
      const currentSession = sessionIdRef.current;
      sound.playPlayerHurt();
      setCombo(0);
      setFlawlessStreak(0);
      setWordHadMistake(true);
      setDamageTaken((d) => d + dmg);
      setWaveDamageTaken((d) => d + dmg);

      setPlayerHp((prev) => {
        const next = Math.max(0, prev - dmg);
        if (next <= 0) {
          window.setTimeout(() => {
            if (sessionIdRef.current === currentSession) {
              finalizeSession(false, wave, enemiesDefeated, damageTaken + dmg);
            }
          }, 340);
        }
        return next;
      });
    },
    [damageTaken, enemiesDefeated, finalizeSession, menuOpen, mode, screen, wave]
  );

  const executeMove = useCallback(
    (move: SwordMove, tierLabel: 'normal' | 'flawless_special' | 'rare', dmgOverride?: number) => {
      const mult = tierLabel === 'rare' ? 1.55 : tierLabel === 'flawless_special' ? 1.35 : 1.0;
      const dmg =
        dmgOverride ?? Math.round(move.damage * mult * (1 + Math.min(combo, 30) * 0.03));

      sound.playMove(move.sfx);
      setLastMoveName(move.name);
      setLastMoveRare(Boolean(move.rare || tierLabel === 'rare'));
      setLastMoveStyle(
        tierLabel === 'rare'
          ? `Rare Mythic Art · ${dmg} DMG`
          : tierLabel === 'flawless_special'
            ? `Flawless Special · ${dmg} DMG`
            : `${move.style} · ${dmg} DMG`
      );
      setLastMoveKey((k) => k + 1);
      setMovesUsed((c) => c + 1);
      setDamageDealt((d) => d + dmg);
      setScore((s) => s + dmg * 2);

      if (move.rare || tierLabel === 'rare') {
        unlockAchievement('rare_execution');
      }

      updateProfile((p) => {
        const already = p.stats.unlockedMoves.includes(move.id);
        const nextUnlocked = already ? p.stats.unlockedMoves : [...p.stats.unlockedMoves, move.id];
        if (!already) setNewMovesUnlocked((n) => n + 1);
        if (nextUnlocked.length >= 50) unlockAchievement('codex_50');
        if (nextUnlocked.length >= SWORD_MOVES.length) unlockAchievement('codex_120');

        return {
          ...p,
          stats: {
            ...p.stats,
            unlockedMoves: nextUnlocked,
            rareMovesUsed: p.stats.rareMovesUsed + (move.rare ? 1 : 0),
          },
        };
      });

      const res = arenaRef.current?.triggerStrike(move, dmg, tierLabel);
      if (res?.parried) {
        setSessionParries((sp) => sp + 1);
        updateProfile((p) => {
          const totalParries = p.stats.totalParries + 1;
          if (totalParries >= 5) unlockAchievement('parry_master');
          return {...p, stats: {...p.stats, totalParries}};
        });
      }
    },
    [combo, unlockAchievement, updateProfile]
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

        const isWordBreak = expected === ' ' || expected === '.' || expected === ',';
        if (isWordBreak) {
          const nextWordStep = wordStep + 1;
          setWordStep(nextWordStep);

          // Special move when finishing a word with ZERO mistakes; Rare Mythic Art at 3x flawless streak!
          let tierLabel: 'normal' | 'flawless_special' | 'rare' = 'normal';
          if (!wordHadMistake) {
            const nextFlawless = flawlessStreak + 1;
            setFlawlessStreak(nextFlawless);
            setFlawlessWords((fw) => fw + 1);
            if (nextFlawless >= 5) unlockAchievement('flawless_streak_5');
            if (nextFlawless % 3 === 0) {
              tierLabel = 'rare';
            } else {
              tierLabel = 'flawless_special';
            }
          } else {
            setFlawlessStreak(0);
          }
          setWordHadMistake(false);

          const move = pickMoveForCombo(nextCombo, nextWordStep, tierLabel);
          executeMove(move, tierLabel);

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
          sound.playKeyStrike(nextCombo);
          arenaRef.current?.triggerQuickSlash('#fde68a');
          setScore((s) => s + 10);
        }
      } else {
        sound.playError();
        setCombo(0);
        setFlawlessStreak(0);
        setWordHadMistake(true);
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
      flawlessStreak,
      menuOpen,
      mode,
      profile.prefs.learnLessonId,
      profile.prefs.trainSubMode,
      profile.stats.completedLessons,
      profile.stats.weakKeys,
      screen,
      streamText,
      typedIndex,
      unlockAchievement,
      updateProfile,
      wordHadMistake,
      wordStep,
    ]
  );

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

  // Fixed bug: previewing a move from the Codex no longer corrupts Title screen state!
  const handlePreviewMove = (move: SwordMove) => {
    if (screen === 'TITLE') {
      sound.playMove(move.sfx);
      arenaRef.current?.triggerStrike(move, 0, move.rare ? 'rare' : 'flawless_special');
      return;
    }
    if (screen === 'PAUSED') setScreen('PLAYING');
    executeMove(move, move.rare ? 'rare' : move.style === 'Sovereign Finishers' ? 'flawless_special' : 'normal', 18);
  };

  const isPaused = screen === 'PAUSED' || menuOpen;

  return (
    <main className="relative w-full h-[100dvh] flex flex-col overflow-hidden bg-[#0a0d12]">
      {/* Strictly ONLY 2 buttons at top corners for a clean mobile interface */}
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

      {/* Upper 2/3: True-Contact Fighting Game Arena */}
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
          lastMoveRare={lastMoveRare}
          lastMoveKey={lastMoveKey}
          achievementToast={achievementToast}
          showHud={screen === 'PLAYING' || screen === 'PAUSED'}
          onPlayerDamaged={handlePlayerDamaged}
          onEnemyDefeated={handleEnemyDefeated}
          onEnemyHpChange={(hp, maxHp) => {
            setEnemyHp(hp);
            setEnemyMaxHp(maxHp);
          }}
        />
      </section>

      {/* Lower 1/3: Bold Single-Line 2x-Tall Horizontal Scrolling Typing Bar */}
      <section className="flex-[1] min-h-0 w-full">
        <TypingDeck
          text={streamText}
          typedIndex={typedIndex}
          fontSizeCm={profile.prefs.fontSizeCm}
          mode={mode}
          mistakePulse={mistakePulse}
          flawlessStreak={flawlessStreak}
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
