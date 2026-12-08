'use client';

import { Markdown } from './markdown';

/**
 * Messages as typographic blocks, not chat bubbles.
 *
 * The user's writing sits at full weight. The model's answer is marked by a
 * single hairline rule and a dot — enough to tell the voices apart, not enough
 * to make it look like a messaging app. No avatars, no name labels, no
 * timestamps in the flow.
 */

export function MessageBlock({
  role,
  content,
  streaming = false,
  sealed = false,
}: {
  role: 'user' | 'model';
  content: string;
  streaming?: boolean;
  /** Decrypted in this browser. Marked so the reader knows what they are looking at. */
  sealed?: boolean;
}) {
  if (role === 'user') {
    return (
      <article className="relative prose-journal whitespace-pre-wrap text-ink">
        {sealed ? (
          <span
            aria-hidden
            // Centred on the first line: (30.6px line − 10px mark) / 2.
            className="absolute -left-5 top-[10px] size-2.5 border border-line bg-sealed rounded-control"
            title="Sealed — decrypted locally"
          />
        ) : null}
        {content}
      </article>
    );
  }

  return (
    <article
      className="relative pl-9"
      // Announced only WHILE streaming. A permanently live region over a
      // forty-turn transcript would re-announce the whole history on every
      // render; without one at all, the model's reply — the thing the person
      // is waiting for — arrived completely silently.
      aria-live={streaming ? 'polite' : undefined}
      aria-busy={streaming || undefined}
    >
      {/* The AI's turn is marked the way a reference book marks a gloss: a
          mark hung in the margin, not a coloured side stripe. It hangs in a
          gutter wider than itself — it used to be 24px wide in a 20px gutter
          and sat on the first letter of every reply — and is centred on the
          first line (30.6px at 18px/1.7). */}
      <span aria-hidden className="absolute left-0 top-[3px] grid size-6 place-items-center rounded-full bg-accent-wash text-[11px] font-semibold text-accent">
        AI
      </span>
      <div className="prose-journal text-ink-2">
        <Markdown text={content} reveal={streaming} />
        {streaming ? (
          <span aria-hidden className="animate-caret ml-0.5 inline-block text-accent">
            ▌
          </span>
        ) : null}
      </div>
    </article>
  );
}

/**
 * A sealed message with the vault locked.
 *
 * There is genuinely nothing to render here: the server holds ciphertext, and
 * this component has no key. That is not a loading state, it is the guarantee
 * working — so it says so rather than showing a spinner.
 */
export function SealedBlock({ onUnlock }: { onUnlock?: () => void }) {
  return (
    <article className="flex flex-wrap items-center gap-x-2.5 gap-y-2 rounded-card border border-dashed border-sealed bg-sealed/10 px-4 py-3">
      <span className="size-2.5 shrink-0 border border-line bg-sealed rounded-control" aria-hidden />
      <p className="text-[13px] text-ink-3">
        <span className="text-sealed">Sealed.</span> Only your passphrase opens this — not us,
        not the AI.
      </p>
      {onUnlock ? (
        <button
          type="button"
          onClick={onUnlock}
          className="ml-auto border border-sealed px-2.5 py-1 text-[13px] text-sealed transition-colors hover:bg-sealed/10 rounded-control"
        >
          Unlock
        </button>
      ) : null}
    </article>
  );
}
