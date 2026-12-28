import React, {useEffect, useMemo, useRef, useState} from 'react';
import {FINGER_MAP} from '../game/drills';
import {SentenceSource} from '../game/sentenceEngine';
import {GameMode} from '../game/types';

interface TypingDeckProps {
  text: string;
  typedIndex: number;
  fontSizeCm: number;
  mode: GameMode;
  mistakePulse: number;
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

export function TypingDeck({
  text,
  typedIndex,
  fontSizeCm,
  mode,
  mistakePulse,
  touchKeypad,
  disabled,
  sentenceSource,
  wordCount,
  onCharInput,
}: TypingDeckProps) {
  const hiddenInputRef = useRef<HTMLInputElement | null>(null);
  const flowRef = useRef<HTMLDivElement | null>(null);
  const activeCharRef = useRef<HTMLSpanElement | null>(null);
  const [scrollOffset, setScrollOffset] = useState(0);

  const currentChar = text[typedIndex] ?? '';
  const fingerHint = mode === 'learn' ? FINGER_MAP[currentChar.toLowerCase()] : undefined;

  // Group text into unbroken words so Monkeytype lines never split mid-word!
  const tokens = useMemo(() => {
    const out: {chars: {ch: string; globalIdx: number}[]}[] = [];
    let i = 0;
    while (i < text.length) {
      if (text[i] === ' ') {
        out.push({chars: [{ch: ' ', globalIdx: i}]});
        i++;
      } else {
        const chars: {ch: string; globalIdx: number}[] = [];
        while (i < text.length && text[i] !== ' ') {
          chars.push({ch: text[i], globalIdx: i});
          i++;
        }
        out.push({chars});
      }
    }
    return out;
  }, [text]);

  // Smooth Monkeytype-style line scrolling keeping the active line in the viewport!
  useEffect(() => {
    const active = activeCharRef.current;
    const container = flowRef.current;
    if (!active || !container) return;
    const lineTop = active.offsetTop;
    const lineHeight = active.offsetHeight || 42;
    const targetOffset = Math.max(0, lineTop - lineHeight * 0.25);
    setScrollOffset(targetOffset);
  }, [typedIndex, fontSizeCm, text]);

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

  return (
    <div
      onClick={focusMobileKeyboard}
      className="relative w-full h-full bg-[#0d1117] border-t border-[#b8925a]/45 flex flex-col justify-center px-4 sm:px-8 pb-safe overflow-hidden cursor-text"
    >
      {/* Hidden input triggers native mobile OS keyboard cleanly on tap */}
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

      {/* Monkeytype-style full-line scrolling paragraph viewport */}
      <div
        className={`relative w-full max-w-[1180px] mx-auto overflow-hidden ${
          mistakePulse > 0 ? 'animate-shake' : ''
        }`}
        style={{
          height: touchKeypad
            ? `${Math.max(1.2, fontSizeCm * 1.38)}cm`
            : `${Math.max(2.3, fontSizeCm * 2.55)}cm`,
        }}
      >
        <div
          ref={flowRef}
          className="flex flex-wrap items-baseline content-start transition-transform duration-150 ease-out font-mono-typing select-none"
          style={{
            fontSize: `${fontSizeCm}cm`,
            lineHeight: 1.24,
            transform: `translateY(-${scrollOffset}px)`,
          }}
        >
          {tokens.map((token, tIdx) => (
            <span key={tIdx} className="inline-flex whitespace-pre">
              {token.chars.map(({ch, globalIdx}) => {
                const isDone = globalIdx < typedIndex;
                const isCurrent = globalIdx === typedIndex;
                const isSpace = ch === ' ';
                return (
                  <span
                    key={globalIdx}
                    ref={isCurrent ? activeCharRef : undefined}
                    className={`relative inline-block ${
                      isDone
                        ? 'text-[#e2e8f0]'
                        : isCurrent
                          ? 'text-[#f59e0b]'
                          : 'text-[#64748b]'
                    }`}
                  >
                    {/* Crisp Monkeytype vertical amber caret */}
                    {isCurrent && (
                      <span
                        aria-hidden="true"
                        className="absolute left-0 top-[10%] bottom-[10%] w-[3px] rounded-full bg-[#f59e0b] shadow-[0_0_8px_rgba(245,158,11,0.9)]"
                      />
                    )}
                    {isSpace ? (isCurrent ? '\u00A0' : ' ') : ch}
                  </span>
                );
              })}
            </span>
          ))}
        </div>

        {/* Bottom soft fade for upcoming lines */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-5 bg-gradient-to-t from-[#0d1117] to-transparent" />
      </div>

      {/* Subtle quiet footer metadata line inside typing deck */}
      {!touchKeypad && (
        <div className="w-full max-w-[1180px] mx-auto mt-1 flex items-center justify-between text-[10px] text-[#f5f2eb]/45 font-medium tracking-wide pointer-events-none">
          <span>
            {fingerHint
              ? `${fingerHint} · Key ${currentChar === ' ' ? 'Space' : currentChar.toUpperCase()}`
              : 'Tap lines to type'}
          </span>
          <span className="font-mono-typing">
            {sentenceSource === 'live' ? 'Live Web Lines' : `${wordCount.toLocaleString()}+ Word Bank`}
          </span>
        </div>
      )}

      {/* Optional built-in compact Touch Keypad when enabled in Menu */}
      {touchKeypad && (
        <div
          className="mt-1 w-full max-w-[680px] mx-auto flex flex-col gap-1"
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
