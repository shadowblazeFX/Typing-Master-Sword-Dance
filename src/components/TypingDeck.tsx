import React, {useRef} from 'react';
import {FINGER_MAP} from '../game/drills';
import {GameMode} from '../game/types';

interface TypingDeckProps {
  target: string;
  typedIndex: number;
  fontSizeCm: number;
  mode: GameMode;
  mistakePulse: number;
  touchKeypad: boolean;
  disabled: boolean;
  onCharInput: (char: string) => void;
}

const KEY_ROWS = [
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', ';'],
  ['z', 'x', 'c', 'v', 'b', 'n', 'm'],
];

export function TypingDeck({
  target,
  typedIndex,
  fontSizeCm,
  mode,
  mistakePulse,
  touchKeypad,
  disabled,
  onCharInput,
}: TypingDeckProps) {
  const hiddenInputRef = useRef<HTMLInputElement | null>(null);
  const currentChar = target[typedIndex] ?? '';
  const fingerHint = mode === 'learn' ? FINGER_MAP[currentChar.toLowerCase()] : undefined;

  const focusMobileKeyboard = () => {
    if (disabled || touchKeypad) return;
    hiddenInputRef.current?.focus();
  };

  const handleHiddenChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (val.length > 0) {
      const ch = val[val.length - 1];
      onCharInput(ch);
    }
    e.target.value = '';
  };

  return (
    <div
      onClick={focusMobileKeyboard}
      className="relative w-full h-full bg-[#0d1117] border-t border-[#b8925a]/45 flex flex-col items-center justify-center px-3 pb-safe overflow-hidden cursor-text"
    >
      {/* Hidden input triggers native phone OS keyboard on tap without breaking clean 1cm visuals */}
      <input
        ref={hiddenInputRef}
        type="text"
        inputMode="text"
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
        aria-label="Typing input"
        onChange={handleHiddenChange}
        className="absolute opacity-0 w-px h-px pointer-events-none"
      />

      {/* Primary 1cm-default target alphabet / word display */}
      <div
        key={mistakePulse}
        className={`flex items-center justify-center gap-1.5 sm:gap-2.5 max-w-full overflow-hidden ${
          mistakePulse > 0 ? 'animate-shake' : ''
        }`}
      >
        {target.split('').map((ch, idx) => {
          const isDone = idx < typedIndex;
          const isCurrent = idx === typedIndex;
          return (
            <span
              key={`${idx}-${ch}`}
              style={{fontSize: `${fontSizeCm}cm`, lineHeight: 1.05}}
              className={`font-mono-typing font-bold transition-colors duration-100 select-none ${
                isDone
                  ? 'text-[#4ade80]/55'
                  : isCurrent
                    ? 'text-[#f59e0b] underline decoration-[3px] underline-offset-4 drop-shadow-[0_0_12px_rgba(245,158,11,0.45)]'
                    : 'text-[#f5f2eb]'
              }`}
            >
              {ch === ' ' ? '␣' : ch.toUpperCase()}
            </span>
          );
        })}
      </div>

      {/* Subtle finger cue only in Learn mode, or compact built-in Touch Keypad when toggled */}
      {!touchKeypad && fingerHint && (
        <div className="mt-1.5 text-[11px] font-medium tracking-wide text-[#b8925a]">
          {fingerHint} · Key {currentChar.toUpperCase()}
        </div>
      )}

      {touchKeypad && (
        <div
          className="mt-1 w-full max-w-[660px] flex flex-col gap-1"
          onClick={(e) => e.stopPropagation()}
        >
          {KEY_ROWS.map((row, rIdx) => (
            <div key={rIdx} className="flex justify-center gap-1">
              {row.map((key) => {
                const isTarget = key === currentChar.toLowerCase();
                return (
                  <button
                    key={key}
                    type="button"
                    onPointerDown={(e) => {
                      e.preventDefault();
                      if (!disabled) onCharInput(key);
                    }}
                    className={`min-w-[28px] flex-1 max-w-[46px] h-7 sm:h-8 rounded-md font-mono-typing text-xs sm:text-sm font-bold transition-transform active:scale-95 ${
                      isTarget
                        ? 'bg-[#f59e0b] text-[#0a0d12]'
                        : 'bg-[#1a2230] text-[#f5f2eb]/90 border border-white/10'
                    }`}
                  >
                    {key.toUpperCase()}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
