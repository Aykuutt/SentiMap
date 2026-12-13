import { useEffect, useRef, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { Card } from '../../../ui/ui';
import { cx } from '../../../ui/cx';
import { QUICK_PROMPTS } from './data';

// **kalın** biçimini destekleyen basit metin çizici (HTML enjekte etmez)
const RichText = ({ text }) =>
  text.split('\n').map((line, i) => (
    <p key={i} className={cx(line.trim() === '' && 'h-2')}>
      {line.split(/(\*\*[^*]+\*\*)/g).map((part, j) =>
        part.startsWith('**') && part.endsWith('**') ? <strong key={j} className="font-semibold">{part.slice(2, -2)}</strong> : part
      )}
    </p>
  ));

export const TripChat = ({ messages, onSend, busy, className }) => {
  const [text, setText] = useState('');
  const listRef = useRef(null);

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, busy]);

  const submit = (value) => {
    const v = value.trim();
    if (!v || busy) return;
    onSend(v);
    setText('');
  };

  return (
    <Card className={cx('flex flex-col', className)}>
      <div className="px-5 pt-5 pb-2">
        <h2 className="headline text-label">Asistan</h2>
        <p className="text-[13px] text-label-2">Planı yazarak değiştirin.</p>
      </div>

      <div ref={listRef} className="max-h-[26rem] min-h-[10rem] flex-1 space-y-3 overflow-y-auto px-5 py-3" aria-live="polite">
        {messages.map((m) => (
          <div key={m.id} className={cx('flex', m.role === 'user' ? 'justify-end' : 'justify-start')}>
            <div
              className={cx(
                'max-w-[85%] space-y-1 rounded-[18px] px-3.5 py-2.5 text-[14px] leading-relaxed',
                m.role === 'user' ? 'rounded-br-[6px] bg-tint text-on-tint' : 'rounded-bl-[6px] bg-control text-label'
              )}
            >
              <RichText text={m.text} />
            </div>
          </div>
        ))}
        {busy && (
          <div className="flex justify-start" aria-label="Asistan yazıyor">
            <div className="flex gap-1 rounded-[18px] rounded-bl-[6px] bg-control px-4 py-3">
              {[0, 1, 2].map((i) => (
                <span key={i} className="skeleton h-1.5 w-1.5 rounded-full" style={{ animationDelay: `${i * 160}ms` }} />
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="flex gap-1.5 overflow-x-auto px-5 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {QUICK_PROMPTS.map((p) => (
          <button
            key={p}
            type="button"
            disabled={busy}
            onClick={() => submit(p)}
            className="press shrink-0 rounded-full border border-separator px-3 py-1.5 text-[13px] text-label hover:bg-control disabled:opacity-40"
          >
            {p}
          </button>
        ))}
      </div>

      <form
        className="flex items-center gap-2 border-t border-separator px-3 py-3"
        onSubmit={(e) => {
          e.preventDefault();
          submit(text);
        }}
      >
        <label htmlFor="trip-chat-input" className="sr-only">Mesaj</label>
        <input
          id="trip-chat-input"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Örn. ikinci günü daha sakin yap"
          className="h-10 min-w-0 flex-1 rounded-full bg-surface-2 px-4 text-[15px] text-label placeholder:text-label-3 focus:outline-none focus:ring-2 focus:ring-tint"
        />
        <button
          type="submit"
          disabled={!text.trim() || busy}
          className="press flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-tint text-on-tint disabled:opacity-30"
          aria-label="Gönder"
        >
          <ArrowUp size={18} strokeWidth={2.5} />
        </button>
      </form>
    </Card>
  );
};
