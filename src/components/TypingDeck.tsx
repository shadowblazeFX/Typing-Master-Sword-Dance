import React, {useEffect, useRef, useState} from 'react';
import {FINGER_MAP} from '../game/drills';
import {SentenceSource} from '../game/sentenceEngine';
import {GameMode} from '../game/types';

interface TypingDeckProps {
  text: string;
  typedIndex: number;
  fontSizeCm: number;
  mode: GameMode;
  mistakePulse: number;
  flawlessStreak: number;
  touchKeypad: boolean;
  disabled: boolean;
  sentenceSource: SentenceSource;
  wordCount: number;
  onCharInput: (char: string) => void;
}

const KEY_ROWS = [
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', ';'],
  ['z', 'x', 'c', 'v', 'b', 'n', 'm', ' '],
];

/**
 * Single-line, 2x-tall horizontal scrolling Monkeytype ribbon designed for
 * instant phone-landscape legibility (never wraps to 2 lines!).
 */
export function TypingDeck({
  text,
  typedIndex,
  fontSizeCm,
  mode,
  mistakePulse,
  flawlessStreak,
  touchKeypad,
  disabled,
  sentenceSource,
  wordCount,
  onCharInput,
}: TypingDeckProps) {
  const hiddenInputRef = useRef<HTMLInputElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const activeCharRef = useRef<HTMLSpanElement | null>(null);
  const [translateX, setTranslateX] = useState(0);

  const currentChar = text[typedIndex] ?? '';
  const fingerHint = mode === 'learn' ? FINGER_MAP[currentChar.toLowerCase()] : undefined;

  // Render a crisp window around typedIndex so DOM stays tiny and ultra-fast at 60fps
  const windowStart = Math.max(0, typedIndex - 22);
  const windowEnd = Math.min(text.length, typedIndex + 56);
  const visibleSlice = text.slice(windowStart, windowEnd);

  // Smooth horizontal tracking keeping the active letter ~24% from the left edge
  useEffect(() => {
    const active = activeCharRef.current;
    const viewport = viewportRef.current;
    if (!active || !viewport) return;
    const anchor = viewport.clientWidth * 0.24;
    const offset = active.offsetLeft - anchor;
    setTranslateX(offset);
  }, [typedIndex, fontSizeCm, text, touchKeypad]);

  const focusMobileKeyboard = () => {
    if (disabled || touchKeypad) return;
    hiddenInputRef.current?.focus();
  };

  const handleHiddenChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (val.length > 0) {
      onCharInput(val[val.length - 1]);
    }
    e.target.value = '';
  };

  // Single-line 2x tall height derived from fontSizeCm (default 1.0 -> bold ~1.65cm tall single line!)
  const singleLineFont = touchKeypad
    ? `clamp(26px, ${fontSizeCm * 0.95}cm, 48px)`
    : `clamp(40px, ${fontSizeCm * 1.68}cm, 92px)`;

  return (
    <div
      onClick={focusMobileKeyboard}
      className="relative w-full h-full bg-[#0d1117] border-t border-[#b8925a]/45 flex flex-col justify-center overflow-hidden pb-safe cursor-text"
    >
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

      {/* Single-line 2x-tall horizontal scrolling text track */}
      <div
        ref={viewportRef}
        className={`relative w-full flex items-center overflow-hidden ${
          mistakePulse > 0 ? 'animate-shake' : ''
        }`}
        style={{minHeight: touchKeypad ? '46px' : '82px'}}
      >
        <div
          className="flex items-center whitespace-pre flex-nowrap font-mono-typing font-bold tracking-[0.02em] transition-transform duration-100 ease-out select-none"
          style={{
            fontSize: singleLineFont,
            lineHeight: 1.0,
            transform: `translate3d(${-translateX}px, 0, 0)`,
          }}
        >
          {visibleSlice.split('').map((ch, localIdx) => {
            const globalIdx = windowStart + localIdx;
            const isDone = globalIdx < typedIndex;
            const isCurrent = globalIdx === typedIndex;
            const isSpace = ch === ' ';
            return (
              <span
                key={globalIdx}
                ref={isCurrent ? activeCharRef : undefined}
                className={`relative inline-block ${
                  isDone
                    ? 'text-[#cbd5e1]/45'
                    : isCurrent
                      ? 'text-[#f59e0b] drop-shadow-[0_0_16px_rgba(245,158,11,0.45)]'
                      : 'text-[#f5f2eb]'
                }`}
              >
                {isCurrent && (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 top-[6%] bottom-[6%] w-[4px] rounded-full bg-[#f59e0b] shadow-[0_0_10px_rgba(245,158,11,0.95)]"
                  />
                )}
                {isSpace ? (isCurrent ? '\u00A0' : '\u00A0') : ch}
              </span>
            );
          })}
        </div>

        {/* Clean edge fade masks */}
        <div className="pointer-events-none absolute inset-y-0 left-0 w-10 sm:w-16 bg-gradient-to-r from-[#0d1117] to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-10 sm:w-16 bg-gradient-to-l from-[#0d1117] to-transparent" />
      </div>

      {/* Quiet minimal metadata bar inside typing zone */}
      {!touchKeypad && (
        <div className="w-full px-4 sm:px-6 mt-1 flex items-center justify-between text-[10px] text-[#f5f2eb]/48 font-medium tracking-wide pointer-events-none">
          <span>
            {fingerHint
              ? `${fingerHint} · Key ${currentChar === ' ' ? 'Space' : currentChar.toUpperCase()}`
              : flawlessStreak >= 2
                ? `Flawless ×${flawlessStreak} · Rare Art Next at 3`
                : 'Tap line to type'}
          </span>
          <span className="font-mono-typing">
            {sentenceSource === 'live' ? 'Live Web Lines' : `${wordCount.toLocaleString()}+ Word Bank`}
          </span>
        </div>
      )}

      {touchKeypad && (
        <div
          className="mt-1 px-2 w-full max-w-[680px] mx-auto flex flex-col gap-1"
          onClick={(e) => e.stopPropagation()}
        >
          {KEY_ROWS.map((row, rIdx) => (
            <div key={rIdx} className="flex justify-center gap-1">
              {row.map((key) => {
                const isTarget = key === currentChar.toLowerCase();
                const isSpace = key === ' ';
                return (
                  <button
                    key={key}
                    type="button"
                    onPointerDown={(e) => {
                      e.preventDefault();
                      if (!disabled) onCharInput(key);
                    }}
                    className={`h-7 sm:h-8 rounded-md font-mono-typing text-xs font-bold transition-transform active:scale-95 ${
                      isSpace ? 'flex-[2.2] max-w-[110px]' : 'flex-1 max-w-[44px] min-w-[26px]'
                    } ${
                      isTarget
                        ? 'bg-[#f59e0b] text-[#0a0d12]'
                        : 'bg-[#1a2230] text-[#f5f2eb]/90 border border-white/10'
                    }`}
                  >
                    {isSpace ? 'SPACE' : key.toUpperCase()}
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
