import type { ReactNode } from 'react';

/**
 * The small slice of Markdown the model actually writes: paragraphs, numbered
 * and bulleted lists, **bold**, *italic* and `code`. Rendered as React nodes,
 * never as HTML, so nothing in a reply can become markup.
 *
 * Replies used to be printed raw, so a numbered plan arrived as
 * "3. **Practice aloud**" with the asterisks showing.
 *
 * `reveal` wraps each word in the fade-up span used while a reply streams.
 * Words are keyed by position inside their run of text, and a stream only ever
 * appends, so words already on screen keep their identity and do not replay.
 */

const ORDERED = /^\s*(\d+)[.)]\s+(.*)$/;
const BULLET = /^\s*[-*•]\s+(.*)$/;
const HEADING = /^\s*#{1,6}\s+(.*)$/;

type Block =
  | { kind: 'p'; lines: string[] }
  | { kind: 'ol'; start: number; items: string[] }
  | { kind: 'ul'; items: string[] };

function blocks(text: string): Block[] {
  const out: Block[] = [];
  let para: string[] = [];
  const flush = () => {
    if (para.length) out.push({ kind: 'p', lines: para });
    para = [];
  };

  for (const raw of text.split('\n')) {
    const line = raw.trimEnd();
    const ol = ORDERED.exec(line);
    const ul = BULLET.exec(line);
    const last = out[out.length - 1];

    if (!line.trim()) {
      flush();
    } else if (ol) {
      flush();
      if (last?.kind === 'ol' && para.length === 0) last.items.push(ol[2]!);
      else out.push({ kind: 'ol', start: Number(ol[1]), items: [ol[2]!] });
    } else if (ul) {
      flush();
      if (last?.kind === 'ul') last.items.push(ul[1]!);
      else out.push({ kind: 'ul', items: [ul[1]!] });
    } else {
      const h = HEADING.exec(line);
      para.push(h ? `**${h[1]}**` : line);
    }
  }
  flush();
  return out;
}

const INLINE = /(\*\*[^*]+\*\*|__[^_]+__|`[^`]+`|\*[^*\s][^*]*\*|_[^_\s][^_]*_)/g;

function words(text: string, reveal: boolean, key: string): ReactNode {
  if (!reveal) return text;
  return text.split(/(\s+)/).map((w, i) => (
    <span key={`${key}.${i}`} className="animate-reveal-word">
      {w}
    </span>
  ));
}

function inline(text: string, reveal: boolean, key: string): ReactNode[] {
  return text.split(INLINE).map((part, i) => {
    const k = `${key}.${i}`;
    if (!part) return null;
    if ((part.startsWith('**') && part.endsWith('**')) || (part.startsWith('__') && part.endsWith('__')))
      return (
        <strong key={k} className="font-semibold text-ink">
          {words(part.slice(2, -2), reveal, k)}
        </strong>
      );
    if (part.startsWith('`') && part.endsWith('`'))
      return (
        <code key={k} className="rounded-sm bg-sunken px-1 font-mono text-[0.85em]">
          {part.slice(1, -1)}
        </code>
      );
    if ((part.startsWith('*') && part.endsWith('*')) || (part.startsWith('_') && part.endsWith('_')))
      return <em key={k}>{words(part.slice(1, -1), reveal, k)}</em>;
    return <span key={k}>{words(part, reveal, k)}</span>;
  });
}

export function Markdown({ text, reveal = false }: { text: string; reveal?: boolean }) {
  return (
    <>
      {blocks(text).map((b, i) => {
        const k = `b${i}`;
        if (b.kind === 'p')
          return (
            <p key={k} className="mt-4 first:mt-0">
              {b.lines.map((l, j) => (
                <span key={j}>
                  {j > 0 ? <br /> : null}
                  {inline(l, reveal, `${k}.${j}`)}
                </span>
              ))}
            </p>
          );
        const List = b.kind === 'ol' ? 'ol' : 'ul';
        return (
          <List
            key={k}
            start={b.kind === 'ol' ? b.start : undefined}
            className={`mt-4 flex flex-col gap-2 pl-6 first:mt-0 ${
              b.kind === 'ol' ? 'list-decimal marker:text-ink-3' : 'list-disc marker:text-accent'
            }`}
          >
            {b.items.map((item, j) => (
              <li key={j} className="pl-1">
                {inline(item, reveal, `${k}.${j}`)}
              </li>
            ))}
          </List>
        );
      })}
    </>
  );
}
