import { useEffect } from 'react';
import { ArrowLeft, Info, Mail } from 'lucide-react';
import { Button, Card, SegmentedControl } from '../../ui/ui';
import { LEGAL_DRAFT, LEGAL_PAGES } from './legalContent';

// İletişim: proje kökündeki .env içinde VITE_CONTACT_EMAIL tanımlanırsa sayfanın altında görünür
const CONTACT_EMAIL = (import.meta.env.VITE_CONTACT_EMAIL || '').trim();

// Metindeki **kalın**, `kod` ve [bağlantı](adres) işaretlerini gösterir; kalanı düz metindir
const INLINE = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/;

const Inline = ({ text }) =>
  text.split(INLINE).map((part, i) => {
    if (part.startsWith('**')) return <strong key={i} className="font-semibold text-label">{part.slice(2, -2)}</strong>;
    if (part.startsWith('`')) return <code key={i} className="break-all rounded bg-control px-1 py-0.5 text-[13px]">{part.slice(1, -1)}</code>;
    const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (!link) return part;
    const external = !link[2].startsWith('#');
    return (
      <a key={i} href={link[2]} className="font-medium text-tint hover:underline" {...(external && { target: '_blank', rel: 'noopener noreferrer' })}>
        {link[1]}
      </a>
    );
  });

// Geniş ekranda tablo, telefonda alt alta kayıtlar (yana kaydırma gerekmez)
const LegalTable = ({ head, rows }) => (
  <>
    <table className="mt-3 hidden w-full border-collapse text-left text-[14px] leading-relaxed sm:table">
      <thead>
        <tr className="border-b border-separator">
          {head.map((h) => (
            <th key={h} scope="col" className="py-2 pr-4 font-semibold text-label last:pr-0">{h}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row[0]} className="border-b border-separator align-top last:border-0">
            {row.map((cell, i) => (
              <td key={head[i]} className="py-2.5 pr-4 text-label-2 last:pr-0"><Inline text={cell} /></td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
    <ul className="mt-3 divide-y divide-separator sm:hidden">
      {rows.map((row) => (
        <li key={row[0]} className="py-3 text-[15px] leading-relaxed text-label-2">
          <p className="font-semibold text-label"><Inline text={row[0]} /></p>
          {row.slice(1).map((cell, i) => (
            <p key={head[i + 1]} className="mt-1">
              <span className="text-label-3">{head[i + 1]}:</span> <Inline text={cell} />
            </p>
          ))}
        </li>
      ))}
    </ul>
  </>
);

const Block = ({ block }) => {
  if (block.h2) return <h2 className="title-2 mt-9 text-label">{block.h2}</h2>;
  if (block.h3) return <h3 className="headline mt-6 text-label">{block.h3}</h3>;
  if (block.table) return <LegalTable {...block.table} />;
  if (block.list) {
    return (
      <ul className="mt-2 list-disc space-y-1.5 pl-5 text-[15px] leading-relaxed text-label-2 marker:text-label-3">
        {block.list.map((t) => (
          <li key={t}><Inline text={t} /></li>
        ))}
      </ul>
    );
  }
  return <p className="mt-3 text-[15px] leading-relaxed text-label-2"><Inline text={block.p} /></p>;
};

/** Yasal sayfalar: #gizlilik, #kvkk, #kosullar, #yerel-depolama */
export const LegalPage = ({ page, onBack }) => {
  useEffect(() => {
    window.scrollTo(0, 0);
    const previous = document.title;
    document.title = `${page.title} · Mekanly`;
    return () => {
      document.title = previous;
    };
  }, [page]);

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8 md:px-8 md:py-12">
      <Button variant="plain" size="sm" icon={ArrowLeft} onClick={onBack} className="-ml-3">
        Geri dönün
      </Button>

      <div className="mt-4 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <SegmentedControl
          size="sm"
          label="Yasal sayfalar"
          value={page.hash}
          onChange={(hash) => {
            window.location.hash = hash;
          }}
          options={LEGAL_PAGES.map((p) => ({ value: p.hash, label: p.short }))}
        />
      </div>

      <Card as="article" className="mt-4 p-6 sm:p-8" aria-labelledby="legal-title">
        <h1 id="legal-title" className="title-large text-label">
          {page.title}
        </h1>
        <p className="mt-1 text-[13px] text-label-3">Son güncelleme: {page.updated}</p>

        {LEGAL_DRAFT && (
          <p className="mt-5 flex gap-2 rounded-xl bg-control px-4 py-3 text-[14px] leading-relaxed text-label-2">
            <Info size={17} className="mt-0.5 shrink-0 text-tint" aria-hidden="true" />
            Bu metin taslaktır. Hukuki incelemeden geçmiş son hâli yakında burada yayınlanacak.
          </p>
        )}

        {page.blocks.map((block, i) => (
          <Block key={i} block={block} />
        ))}

        {CONTACT_EMAIL && (
          <p className="mt-8 flex flex-wrap items-center gap-2 border-t border-separator pt-5 text-[15px] text-label-2">
            <Mail size={16} aria-hidden="true" /> Sorularınız için:
            <a href={`mailto:${CONTACT_EMAIL}`} className="font-medium text-tint hover:underline">
              {CONTACT_EMAIL}
            </a>
          </p>
        )}
      </Card>
    </div>
  );
};

export default LegalPage;
