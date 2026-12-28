import React from 'react';
import {Play, RotateCcw, Volume2, VolumeX} from 'lucide-react';

interface PauseModalProps {
  open: boolean;
  fontSizeCm: number;
  soundEnabled: boolean;
  onResume: () => void;
  onRestart: () => void;
  onToggleSound: () => void;
  onChangeFontSize: (cm: number) => void;
  onOpenMenu: () => void;
}

export function PauseModal({
  open,
  fontSizeCm,
  soundEnabled,
  onResume,
  onRestart,
  onToggleSound,
  onChangeFontSize,
  onOpenMenu,
}: PauseModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/65 backdrop-blur-sm p-4">
      <div className="w-full max-w-sm rounded-xl bg-[#0f141c] border border-[#b8925a]/35 p-5 shadow-2xl space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold text-[#f5f2eb]">Paused</h2>
          <button
            type="button"
            onClick={onToggleSound}
            aria-label="Toggle sound"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg bg-white/[0.06] text-[#f5f2eb]"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4 text-[#f59e0b]" /> : <VolumeX className="w-4 h-4" />}
          </button>
        </div>

        {/* Quick 1cm font tweak */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs text-[#f5f2eb]/75">
            <span>Letter Height</span>
            <span className="font-mono-typing text-[#f59e0b] font-semibold">
              {fontSizeCm.toFixed(1)} cm
            </span>
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {[0.8, 1.0, 1.2].map((val) => (
              <button
                key={val}
                type="button"
                onClick={() => onChangeFontSize(val)}
                className={`min-h-[40px] rounded-md text-xs font-mono-typing font-semibold border transition-colors ${
                  Math.abs(fontSizeCm - val) < 0.05
                    ? 'bg-[#f59e0b] text-[#0a0d12] border-[#f59e0b]'
                    : 'bg-white/[0.04] text-[#f5f2eb]/80 border-white/10'
                }`}
              >
                {val.toFixed(1)} cm
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-2 pt-1">
          <button
            type="button"
            onClick={onResume}
            className="w-full min-h-[46px] rounded-lg bg-[#f59e0b] text-[#0a0d12] font-semibold text-sm flex items-center justify-center gap-2 hover:bg-[#fbbf24] transition-colors"
          >
            <Play className="w-4 h-4" />
            Resume
          </button>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onRestart}
              className="min-h-[44px] rounded-lg bg-white/[0.06] border border-white/10 text-[#f5f2eb] font-semibold text-xs flex items-center justify-center gap-1.5 hover:bg-white/10 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Restart
            </button>
            <button
              type="button"
              onClick={onOpenMenu}
              className="min-h-[44px] rounded-lg bg-white/[0.06] border border-white/10 text-[#f5f2eb] font-semibold text-xs hover:bg-white/10 transition-colors"
            >
              Modes &amp; Moves
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
