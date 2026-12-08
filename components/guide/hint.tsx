'use client';

import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';

import { GLOSSARY, type Term } from './glossary';

/**
 * A small symbol that holds an explanation until it is asked for.
 *
 * Opens on hover for a mouse, and on tap or focus for everyone else — a hover
 * tooltip alone is unreachable on a phone, and phones are where a journal gets
 * written. Click pins it open; Escape or a click elsewhere closes it.
 *
 * Explanations used to sit in the layout as running text under every control,
 * which made each screen read like its own manual. Behind a symbol they cost
 * eighteen pixels until someone wants them.
 *
 * `?` is for a word the app invented (see Hint); `i` is for how something works.
 */
export function Footnote({
  label,
  heading,
  symbol = 'i',
  align = 'auto',
  children,
}: {
  /** What the button is about, for screen readers: "About sealing". */
  label: string;
  heading?: ReactNode;
  symbol?: '?' | 'i';
  align?: 'auto' | 'left' | 'right';
  children: ReactNode;
}) {
  const id = useId();
  const [hover, setHover] = useState(false);
  const [pinned, setPinned] = useState(false);
  // Horizontal offset from the symbol, in px, chosen to keep the note on screen.
  const [shift, setShift] = useState(0);
  const wrap = useRef<HTMLSpanElement>(null);
  const open = hover || pinned;

  useEffect(() => {
    if (!pinned) return;
    function onDown(e: PointerEvent) {
      if (!wrap.current?.contains(e.target as Node)) setPinned(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setPinned(false);
    }
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [pinned]);

  // Slide the note sideways just far enough to sit inside a 16px margin, so a
  // symbol near either edge of a phone never pushes it off the screen.
  useLayoutEffect(() => {
    if (!open || align !== 'auto' || !wrap.current) return;
    const { left } = wrap.current.getBoundingClientRect();
    const width = Math.min(280, window.innerWidth * 0.8);
    const fit = Math.min(0, window.innerWidth - 16 - width - left);
    setShift(Math.max(fit, 16 - left));
  }, [open, align]);

  return (
    <span
      ref={wrap}
      className="relative inline-flex shrink-0 align-middle normal-case tracking-normal"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      <button
        type="button"
        aria-label={label}
        aria-expanded={open}
        aria-describedby={open ? id : undefined}
        onClick={() => setPinned((p) => !p)}
        onFocus={() => setHover(true)}
        onBlur={() => setHover(false)}
        className={`grid size-[18px] place-items-center rounded-full border border-line bg-canvas text-[12px] leading-none text-ink-2 transition-colors hover:bg-accent hover:text-on-accent focus-visible:bg-accent focus-visible:text-on-accent aria-expanded:bg-accent aria-expanded:text-on-accent ${
          symbol === 'i' ? 'font-serif italic font-semibold' : 'font-sans font-semibold text-ink'
        }`}
      >
        {symbol}
      </button>
      {open ? (
        <span
          id={id}
          role="tooltip"
          className={`absolute top-full z-40 mt-2 block w-[min(280px,80vw)] sheet p-3 text-left font-sans text-[13px] font-normal leading-relaxed text-ink-2 animate-pop-in ${
            align === 'right' ? 'right-0' : ''
          }`}
          style={align === 'right' ? undefined : { left: shift }}
        >
          {heading ? <span className="mb-1 block text-[13px] font-semibold text-ink">{heading}</span> : null}
          {children}
        </span>
      ) : null}
    </span>
  );
}

/** A "?" beside a word this app invented, defined from the glossary. */
export function Hint({ term, align = 'auto' }: { term: Term; align?: 'auto' | 'left' | 'right' }) {
  const { word, plain } = GLOSSARY[term];
  return (
    <Footnote label={`What does “${word}” mean?`} heading={word} symbol="?" align={align}>
      {plain}
    </Footnote>
  );
}
