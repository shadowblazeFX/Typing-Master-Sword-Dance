import React from 'react';
import {RotateCcw} from 'lucide-react';
import {SessionSummary} from '../game/types';

interface EndModalProps {
  summary: SessionSummary | null;
  onPlayAgain: () => void;
  onOpenMenu: () => void;
}

export function EndModal({summary, onPlayAgain, onOpenMenu}: EndModalProps) {
  if (!summary) return null;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="w-full max-w-md rounded-xl bg-[#0f141c] border border-[#b8925a]/40 p-5 shadow-2xl space-y-4">
        <div className="text-center">
          <h2 className="font-display text-2xl font-bold text-[#f5f2eb]">
            {summary.victory ? 'Victory' : 'Defeated'}
          </h2>
          <p className="text-xs text-[#f5f2eb]/65 mt-0.5">
            Wave {summary.waveReached} · {summary.enemiesDefeated} defeated ·{' '}
            {summary.damageTaken === 0 ? 'Flawless (0 DMG)' : `${summary.damageTaken} DMG taken`}
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2 text-center">
          {[
            {label: 'WPM', value: String(summary.wpm)},
            {label: 'Accuracy', value: `${summary.accuracy}%`},
            {label: 'Max Combo', value: String(summary.maxCombo)},
            {label: 'Flawless Words', value: String(summary.flawlessWords)},
            {label: 'Parries', value: String(summary.parries)},
            {label: 'New Moves', value: `+${summary.newMovesUnlocked}`},
          ].map((item) => (
            <div
              key={item.label}
              className="py-2.5 px-2 rounded-lg bg-white/[0.04] border border-white/10"
            >
              <div className="font-mono-typing text-lg font-bold text-[#f59e0b]">
                {item.value}
              </div>
              <div className="text-[10px] text-[#f5f2eb]/60">{item.label}</div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-2.5 pt-1">
          <button
            type="button"
            onClick={onPlayAgain}
            className="min-h-[46px] rounded-lg bg-[#dc2626] hover:bg-[#ef4444] text-[#f5f2eb] font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            Play Again
          </button>
          <button
            type="button"
            onClick={onOpenMenu}
            className="min-h-[46px] rounded-lg bg-white/[0.06] hover:bg-white/10 border border-white/15 text-[#f5f2eb] font-semibold text-sm transition-colors"
          >
            Modes &amp; Codex
          </button>
        </div>
      </div>
    </div>
  );
}
