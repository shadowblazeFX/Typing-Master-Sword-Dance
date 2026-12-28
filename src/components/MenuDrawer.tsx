import React, {useMemo, useState} from 'react';
import {
  BookOpen,
  Keyboard,
  Layers,
  RotateCcw,
  Swords,
  Trophy,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {ACHIEVEMENTS} from '../game/achievements';
import {LEARN_LESSONS, MODE_INFO, TRAIN_MODES} from '../game/drills';
import {STAGES} from '../game/enemies';
import {MOVE_STYLES, SWORD_MOVES} from '../game/moves';
import {
  GameMode,
  MoveStyle,
  PlayerProfile,
  StageId,
  SwordMove,
  TrainSubMode,
} from '../game/types';

interface MenuDrawerProps {
  open: boolean;
  mode: GameMode;
  profile: PlayerProfile;
  onClose: () => void;
  onSelectMode: (mode: GameMode) => void;
  onSelectLesson: (lessonId: string) => void;
  onSelectTrainSubMode: (sub: TrainSubMode) => void;
  onChangeFontSize: (cm: number) => void;
  onToggleSound: () => void;
  onToggleTouchKeypad: () => void;
  onSelectStage: (stageId: StageId) => void;
  onPreviewMove: (move: SwordMove) => void;
}

type DrawerTab = 'modes' | 'moves' | 'settings' | 'stats';

export function MenuDrawer({
  open,
  mode,
  profile,
  onClose,
  onSelectMode,
  onSelectLesson,
  onSelectTrainSubMode,
  onChangeFontSize,
  onToggleSound,
  onToggleTouchKeypad,
  onSelectStage,
  onPreviewMove,
}: MenuDrawerProps) {
  const [tab, setTab] = useState<DrawerTab>('modes');
  const [styleFilter, setStyleFilter] = useState<MoveStyle | 'All'>('All');

  const filteredMoves = useMemo(() => {
    if (styleFilter === 'All') return SWORD_MOVES;
    return SWORD_MOVES.filter((m) => m.style === styleFilter);
  }, [styleFilter]);

  const weakKeyList = useMemo(() => {
    return Object.entries(profile.stats.weakKeys)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8);
  }, [profile.stats.weakKeys]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex">
      <div
        className="absolute inset-0 bg-black/65 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className="relative z-10 w-[90vw] max-w-[460px] h-full bg-[#0f141c] border-r border-[#b8925a]/30 flex flex-col pl-safe shadow-2xl">
        {/* Drawer Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
          <div>
            <h2 className="font-display text-lg font-bold text-[#f5f2eb] leading-tight">
              Typing Master: Sword Dance
            </h2>
            <p className="text-xs text-[#f5f2eb]/60">
              {SWORD_MOVES.length} Moves · {ACHIEVEMENTS.length} Achievements · v1.2.0
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg text-[#f5f2eb]/80 hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="grid grid-cols-4 border-b border-white/10 bg-[#0a0d12]/60">
          {[
            {id: 'modes' as DrawerTab, label: 'Modes', Icon: Swords},
            {id: 'moves' as DrawerTab, label: `${SWORD_MOVES.length} Moves`, Icon: BookOpen},
            {id: 'settings' as DrawerTab, label: 'Setup', Icon: Layers},
            {id: 'stats' as DrawerTab, label: 'Stats', Icon: Trophy},
          ].map(({id, label, Icon}) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`min-h-[44px] flex items-center justify-center gap-1.5 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap ${
                tab === id
                  ? 'border-[#f59e0b] text-[#f59e0b] bg-white/[0.03]'
                  : 'border-transparent text-[#f5f2eb]/65 hover:text-[#f5f2eb]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{label}</span>
            </button>
          ))}
        </div>

        {/* Tab Body */}
        <div className="flex-1 overflow-y-auto drawer-scroll p-4 space-y-4">
          {tab === 'modes' && (
            <>
              <div className="grid grid-cols-2 gap-2.5">
                {MODE_INFO.map((m) => {
                  const active = mode === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        onSelectMode(m.id);
                        onClose();
                      }}
                      className={`text-left p-3 rounded-lg border transition-colors min-h-[68px] ${
                        active
                          ? 'bg-[#f59e0b]/15 border-[#f59e0b] text-[#f5f2eb]'
                          : 'bg-white/[0.03] border-white/10 text-[#f5f2eb]/85 hover:border-[#b8925a]/60'
                      }`}
                    >
                      <div className="text-sm font-semibold">{m.label}</div>
                      <div className="text-[11px] text-[#f5f2eb]/60 mt-0.5 leading-snug">
                        {m.tagline}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Learn Lessons */}
              <div className="pt-2 border-t border-white/10">
                <div className="text-xs font-semibold text-[#b8925a] mb-2">
                  Learn Mode Lessons
                </div>
                <div className="space-y-1.5">
                  {LEARN_LESSONS.map((lesson) => {
                    const selected = profile.prefs.learnLessonId === lesson.id;
                    const done = profile.stats.completedLessons.includes(lesson.id);
                    return (
                      <button
                        key={lesson.id}
                        type="button"
                        onClick={() => {
                          onSelectLesson(lesson.id);
                          onSelectMode('learn');
                          onClose();
                        }}
                        className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg border text-left transition-colors ${
                          selected
                            ? 'bg-[#f59e0b]/10 border-[#f59e0b]/70'
                            : 'bg-white/[0.02] border-white/10 hover:border-white/25'
                        }`}
                      >
                        <div>
                          <div className="text-xs font-semibold text-[#f5f2eb]">
                            {lesson.title} · {lesson.keys}
                          </div>
                          <div className="text-[11px] text-[#f5f2eb]/55">
                            {lesson.description}
                          </div>
                        </div>
                        {done && (
                          <span className="text-[10px] font-semibold text-[#4ade80] shrink-0 ml-2">
                            Cleared
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Train Focus */}
              <div className="pt-2 border-t border-white/10">
                <div className="text-xs font-semibold text-[#b8925a] mb-2">
                  Train Mode Focus
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {TRAIN_MODES.map((tm) => (
                    <button
                      key={tm.id}
                      type="button"
                      onClick={() => {
                        onSelectTrainSubMode(tm.id);
                        onSelectMode('train');
                        onClose();
                      }}
                      className={`py-2 px-1 rounded-md text-[11px] font-semibold border transition-colors ${
                        profile.prefs.trainSubMode === tm.id
                          ? 'bg-[#f59e0b] text-[#0a0d12] border-[#f59e0b]'
                          : 'bg-white/[0.03] text-[#f5f2eb]/80 border-white/10 hover:border-white/25'
                      }`}
                    >
                      {tm.label}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {tab === 'moves' && (
            <>
              <div className="flex flex-wrap gap-1.5">
                {(['All', ...MOVE_STYLES] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setStyleFilter(s)}
                    className={`px-2.5 py-1.5 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap ${
                      styleFilter === s
                        ? 'bg-[#f59e0b] text-[#0a0d12]'
                        : 'bg-white/[0.06] text-[#f5f2eb]/75 hover:bg-white/10'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
              <div className="text-[11px] text-[#f5f2eb]/60">
                Unlocked {profile.stats.unlockedMoves.length} / {SWORD_MOVES.length} · Tap any
                move to preview it in the arena.
              </div>
              <div className="space-y-1.5">
                {filteredMoves.map((mv) => {
                  const unlocked = profile.stats.unlockedMoves.includes(mv.id);
                  return (
                    <button
                      key={mv.id}
                      type="button"
                      onClick={() => {
                        onPreviewMove(mv);
                        onClose();
                      }}
                      className="w-full flex items-center justify-between px-3 py-2 rounded-lg bg-white/[0.03] border border-white/10 hover:border-[#f59e0b]/60 text-left transition-colors"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span
                            className={`text-xs font-semibold truncate ${
                              mv.rare ? 'text-[#fde047]' : 'text-[#f5f2eb]'
                            }`}
                          >
                            {String(mv.id).padStart(3, '0')}. {mv.name}
                          </span>
                          {mv.rare && (
                            <span className="text-[10px] font-semibold text-[#f59e0b] shrink-0">
                              Rare
                            </span>
                          )}
                        </div>
                        <div className="text-[10px] text-[#f5f2eb]/55">
                          {mv.style} · Tier {mv.tier} · {mv.damage} DMG
                        </div>
                      </div>
                      <span
                        className={`text-[10px] font-semibold shrink-0 ml-2 ${
                          unlocked ? 'text-[#4ade80]' : 'text-[#f59e0b]'
                        }`}
                      >
                        {unlocked ? 'Mastered' : 'Preview'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </>
          )}

          {tab === 'settings' && (
            <div className="space-y-5">
              {/* Font Size Control defaulting to 1cm */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-semibold text-[#f5f2eb]">
                    Letter Font Height
                  </span>
                  <span className="font-mono-typing text-sm font-bold text-[#f59e0b]">
                    {profile.prefs.fontSizeCm.toFixed(1)} cm
                  </span>
                </div>
                <input
                  type="range"
                  min={0.6}
                  max={1.4}
                  step={0.1}
                  value={profile.prefs.fontSizeCm}
                  onChange={(e) => onChangeFontSize(parseFloat(e.target.value))}
                  className="w-full accent-[#f59e0b]"
                />
                <div className="flex items-center justify-between mt-1.5 text-[11px] text-[#f5f2eb]/55">
                  <span>0.6 cm</span>
                  <button
                    type="button"
                    onClick={() => onChangeFontSize(1)}
                    className="inline-flex items-center gap-1 text-[#f59e0b] hover:underline font-medium"
                  >
                    <RotateCcw className="w-3 h-3" />
                    Reset to 1.0 cm default
                  </button>
                  <span>1.4 cm</span>
                </div>
              </div>

              {/* Toggles */}
              <div className="space-y-2 pt-2 border-t border-white/10">
                <button
                  type="button"
                  onClick={onToggleSound}
                  className="w-full flex items-center justify-between px-3 py-3 rounded-lg bg-white/[0.03] border border-white/10 min-h-[48px]"
                >
                  <span className="flex items-center gap-2.5 text-sm font-medium">
                    {profile.prefs.soundEnabled ? (
                      <Volume2 className="w-4 h-4 text-[#f59e0b]" />
                    ) : (
                      <VolumeX className="w-4 h-4 text-[#f5f2eb]/50" />
                    )}
                    Sword & Combat Sound
                  </span>
                  <span className="text-xs font-semibold text-[#f59e0b]">
                    {profile.prefs.soundEnabled ? 'On' : 'Off'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={onToggleTouchKeypad}
                  className="w-full flex items-center justify-between px-3 py-3 rounded-lg bg-white/[0.03] border border-white/10 min-h-[48px]"
                >
                  <span className="flex items-center gap-2.5 text-sm font-medium">
                    <Keyboard className="w-4 h-4 text-[#f59e0b]" />
                    Built-in Touch Keypad
                  </span>
                  <span className="text-xs font-semibold text-[#f59e0b]">
                    {profile.prefs.touchKeypad ? 'Shown' : 'Hidden'}
                  </span>
                </button>
              </div>

              {/* Arena Stage Picker */}
              <div className="pt-2 border-t border-white/10">
                <div className="text-xs font-semibold text-[#b8925a] mb-2">Arena Stage</div>
                <div className="grid grid-cols-2 gap-2">
                  {STAGES.map((st) => {
                    const active = profile.prefs.stageId === st.id;
                    return (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => onSelectStage(st.id)}
                        className={`relative overflow-hidden rounded-lg border h-16 text-left p-2 flex items-end transition-colors ${
                          active ? 'border-[#f59e0b]' : 'border-white/15 hover:border-white/35'
                        }`}
                      >
                        <img
                          src={st.imageUrl}
                          alt={st.name}
                          referrerPolicy="no-referrer"
                          className="absolute inset-0 w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />
                        <span className="relative text-[11px] font-semibold text-[#f5f2eb] leading-tight">
                          {st.name}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {tab === 'stats' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-2.5">
                {[
                  {label: 'Best WPM', value: String(profile.stats.bestWpm)},
                  {label: 'Best Accuracy', value: `${profile.stats.bestAccuracy}%`},
                  {label: 'High Score', value: profile.stats.highScore.toLocaleString()},
                  {label: 'Max Combo', value: String(profile.stats.maxCombo)},
                  {label: 'Flawless Bosses', value: String(profile.stats.flawlessBosses)},
                  {label: 'Parries Landed', value: String(profile.stats.totalParries)},
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="p-3 rounded-lg bg-white/[0.03] border border-white/10"
                  >
                    <div className="text-[11px] text-[#f5f2eb]/60">{stat.label}</div>
                    <div className="font-mono-typing text-xl font-bold text-[#f5f2eb] mt-0.5">
                      {stat.value}
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-2 border-t border-white/10">
                <div className="text-xs font-semibold text-[#b8925a] mb-2">
                  Achievements ({profile.stats.unlockedAchievements.length}/{ACHIEVEMENTS.length})
                </div>
                <div className="space-y-1.5">
                  {ACHIEVEMENTS.map((ach) => {
                    const earned = profile.stats.unlockedAchievements.includes(ach.id);
                    return (
                      <div
                        key={ach.id}
                        className={`flex items-center justify-between px-3 py-2 rounded-lg border ${
                          earned
                            ? 'bg-[#f59e0b]/10 border-[#f59e0b]/60'
                            : 'bg-white/[0.02] border-white/10 opacity-75'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-[#f5f2eb]">{ach.title}</div>
                          <div className="text-[10px] text-[#f5f2eb]/60">{ach.description}</div>
                        </div>
                        <span
                          className={`text-[10px] font-semibold shrink-0 ml-2 ${
                            earned ? 'text-[#4ade80]' : 'text-[#f5f2eb]/45'
                          }`}
                        >
                          {earned ? 'Earned' : 'Locked'}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="pt-2 border-t border-white/10">
                <div className="text-xs font-semibold text-[#b8925a] mb-2">
                  Weak Keys to Drill
                </div>
                {weakKeyList.length === 0 ? (
                  <p className="text-xs text-[#f5f2eb]/55">
                    No missed keys recorded yet. Start typing to build your profile.
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {weakKeyList.map(([key, count]) => (
                      <div
                        key={key}
                        className="px-2.5 py-1.5 rounded-md bg-white/[0.04] border border-white/10 text-xs font-mono-typing"
                      >
                        <span className="font-bold text-[#fb7185]">{key.toUpperCase()}</span>
                        <span className="text-[#f5f2eb]/55 ml-1.5">{count}×</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
