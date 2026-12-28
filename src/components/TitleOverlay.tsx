import React from 'react';
import {MODE_INFO} from '../game/drills';
import {GameMode} from '../game/types';

interface TitleOverlayProps {
  selectedMode: GameMode;
  onSelectMode: (mode: GameMode) => void;
  onStart: () => void;
}

export function TitleOverlay({selectedMode, onSelectMode, onStart}: TitleOverlayProps) {
  return (
    <div className="fixed inset-0 z-30 flex flex-col items-center justify-center bg-black/45 backdrop-blur-[1.5px] px-4 py-6">
      <div className="flex flex-col items-center text-center max-w-xl w-full">
        <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden border border-[#b8925a]/50 shadow-2xl mb-3 bg-[#0a0d12]">
          <img
            src="/src/assets/images/emblem_sword_crest_1798452321608.jpg"
            alt="Typing Master: Sword Dance emblem"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>

        <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#f5f2eb] tracking-tight drop-shadow-[0_3px_12px_rgba(0,0,0,0.85)] [text-wrap:balance]">
          Typing Master: Sword Dance
        </h1>
        <p className="mt-2 text-xs sm:text-sm text-[#f5f2eb]/80 max-w-md">
          108 sword moves · Soldiers &amp; boss monsters · 1 cm landscape letters
        </p>

        {/* Compact Mode Selector */}
        <div className="mt-5 grid grid-cols-3 sm:grid-cols-6 gap-1.5 w-full">
          {MODE_INFO.map((m) => {
            const active = selectedMode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => onSelectMode(m.id)}
                className={`min-h-[44px] px-2 py-2 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#f59e0b] text-[#0a0d12] border-[#f59e0b]'
                    : 'bg-[#0d1117]/80 text-[#f5f2eb]/85 border-white/15 hover:border-[#b8925a]/60'
                }`}
              >
                {m.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onStart}
          className="mt-5 px-10 min-h-[48px] rounded-lg bg-[#dc2626] hover:bg-[#ef4444] active:scale-[0.98] text-[#f5f2eb] font-semibold text-sm sm:text-base tracking-wide shadow-lg shadow-[#dc2626]/30 transition-all"
        >
          Start Game
        </button>
      </div>
    </div>
  );
}
